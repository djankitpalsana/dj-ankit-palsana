// Video Editor: trim, music, text, logo, filter, speed, size. Sab kuch browser me.
(() => {
  const $ = id => document.getElementById(id);
  const cv = $('vCanvas'), g = cv.getContext('2d'), video = document.createElement('video'), music = new Audio(), logo = new Image();
  video.playsInline = true; logo.src = 'logo.png';
  let photo = null, gains = null, dest = null, timer = null, recorder = null, cancelled = false;
  const status = t => $('vStatus').textContent = t;
  const num = id => parseFloat($(id).value) || 0;

  function setup() {
    const c = audioCtx();
    if (gains) return;
    dest = c.createMediaStreamDestination();
    gains = [video, music].map(el => {
      const gain = c.createGain();
      c.createMediaElementSource(el).connect(gain);
      gain.connect(c.destination); gain.connect(dest);
      return gain;
    });
  }
  const volumes = () => { if (gains) { gains[0].gain.value = num('vOrig'); gains[1].gain.value = num('vMusicVol'); } };
  const source = () => photo || (video.videoWidth ? video : null);

  function resize() {
    const s = source(); if (!s) return;
    const w = s.videoWidth || s.width, h = s.videoHeight || s.height;
    const sizes = { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [1080, 1080] };
    const k = Math.min(1, 1280 / Math.max(w, h));
    [cv.width, cv.height] = sizes[$('vRatio').value] || [Math.round(w * k / 2) * 2, Math.round(h * k / 2) * 2];
    draw();
  }
  function draw() {
    const s = source(); if (!s) return;
    const w = s.videoWidth || s.width, h = s.videoHeight || s.height;
    g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
    const fit = Math[$('vFit').value === 'fill' ? 'max' : 'min'](cv.width / w, cv.height / h);
    g.filter = $('vFilter').value;
    g.drawImage(s, (cv.width - w * fit) / 2, (cv.height - h * fit) / 2, w * fit, h * fit);
    g.filter = 'none';
    const unit = Math.min(cv.width, cv.height);
    if ($('vLogo').checked && logo.complete && logo.naturalWidth) g.drawImage(logo, cv.width - unit * 0.2, unit * 0.03, unit * 0.17, unit * 0.17);
    const text = $('vText').value.trim();
    if (text) {
      g.font = `900 ${unit * 0.08}px system-ui, sans-serif`; g.textAlign = 'center';
      g.lineWidth = unit * 0.014; g.strokeStyle = '#000'; g.fillStyle = '#fff'; g.lineJoin = 'round';
      const y = cv.height - unit * 0.09;
      g.strokeText(text, cv.width / 2, y, cv.width * 0.94); g.fillText(text, cv.width / 2, y, cv.width * 0.94);
    }
  }

  function stop() {
    clearInterval(timer); video.pause(); music.pause();
    if (recorder?.state === 'recording') recorder.stop();
  }
  const seek = t => new Promise(ok => {
    if (Math.abs(video.currentTime - t) < 0.01) return ok();
    video.onseeked = () => { video.onseeked = null; ok(); };
    video.currentTime = t;
  });

  async function run(record) {
    if (!source()) return status('Pehle video ya photo chuno.');
    if (photo && !music.src) return status('Photo ke saath MP3 bhi chuno.');
    stop(); cancelled = false; setup(); volumes();
    const rate = photo ? 1 : num('vSpeed');
    const start = photo ? 0 : num('vStart');
    const end = photo ? music.duration : Math.min(num('vEnd') || video.duration, video.duration);
    if (!(end > start)) return status('End time, start time se bada hona chahiye.');
    if (!photo) { video.playbackRate = rate; await seek(start); }
    if (music.src) music.currentTime = 0;
    draw();

    if (record) {
      if (!cv.captureStream || !window.MediaRecorder) return status('Is browser me video export nahi hota. Chrome use karo.');
      const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const type = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
      const chunks = [];
      recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6000000 });
      recorder.ondataavailable = e => chunks.push(e.data);
      recorder.onstop = () => {
        if (cancelled) return status('Export roka gaya.');
        const ext = type.startsWith('video/mp4') ? 'mp4' : 'webm';
        download(new Blob(chunks, { type }), 'DJ-Ankit-Video.' + ext);
        status(`✔ Video download ho gayi (${ext.toUpperCase()}).`);
      };
      recorder.start(1000);
    }
    try { if (!photo) await video.play(); if (music.src) await music.play(); }
    catch { cancelled = true; stop(); return status('Video chal nahi payi.'); }
    const began = Date.now();
    timer = setInterval(() => {
      draw();
      const now = photo ? (Date.now() - began) / 1000 : video.currentTime;
      if (record) status(`Export ho raha hai... ${Math.min(100, Math.round((now - start) / (end - start) * 100))}% (page band mat karo)`);
      if (now >= end || (!photo && video.ended)) stop();
    }, 33);
  }

  $('vFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    stop(); photo = null; video.removeAttribute('src'); video.load();
    const url = URL.createObjectURL(f);
    if (f.type.startsWith('image/')) {
      const img = new Image();
      img.onload = () => { photo = img; resize(); status('Photo load ho gayi. Ab MP3 chuno.'); };
      img.src = url;
    } else {
      video.onloadeddata = () => {
        $('vStart').value = 0; $('vEnd').value = isFinite(video.duration) ? video.duration.toFixed(1) : '';
        resize(); status(`Video load ho gayi: ${isFinite(video.duration) ? video.duration.toFixed(1) + ' second' : ''}`);
      };
      video.onerror = () => status('Ye video is browser me nahi khulti.');
      video.src = url;
    }
  };
  $('vMusic').onchange = e => { const f = e.target.files[0]; stop(); if (f) music.src = URL.createObjectURL(f); else music.removeAttribute('src'); };
  $('vRatio').onchange = resize;
  ['vFit', 'vFilter', 'vText', 'vLogo'].forEach(id => $(id).oninput = draw);
  ['vOrig', 'vMusicVol'].forEach(id => $(id).oninput = volumes);
  $('vStart').onchange = () => { if (!photo && video.src) seek(num('vStart')).then(draw); };
  $('vPlay').onclick = () => run(false);
  $('vStop').onclick = () => { cancelled = true; stop(); };
  $('vExport').onclick = () => run(true);
  addEventListener('hashchange', () => { if (location.hash !== '#vedit') { cancelled = true; stop(); } });
})();
