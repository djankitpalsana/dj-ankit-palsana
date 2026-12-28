// Video Editor: trim, music, text, logo, filter, speed, size. Sab kuch browser me.
(() => {
  const $ = id => document.getElementById(id);
  const cv = $('vCanvas'), g = cv.getContext('2d'), video = document.createElement('video'), music = new Audio(), logo = new Image();
  video.playsInline = true; logo.src = 'logo.png';
  const captions = [], freq = new Uint8Array(128);
  let analyser = null, photo = null, gains = null, dest = null, timer = null, recorder = null, cancelled = false;
  const status = t => $('vStatus').textContent = t;
  const num = id => parseFloat($(id).value) || 0;

  let pending = null; // Shorts Maker se aaya hissa
  window.openShort = (file, start, end) => {
    const list = new DataTransfer(); list.items.add(file);
    $('vFile').files = list.files;
    pending = { start, end };
    location.replace('#vedit');
    $('vFile').dispatchEvent(new Event('change'));
  };

  function setup() {
    const c = audioCtx();
    if (gains) return;
    dest = c.createMediaStreamDestination();
    analyser = c.createAnalyser(); analyser.fftSize = 256;
    gains = [video, music].map(el => {
      const gain = c.createGain();
      c.createMediaElementSource(el).connect(gain);
      gain.connect(c.destination); gain.connect(dest); gain.connect(analyser);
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
  // t = video ka time (second), from/to = export ka hissa
  function draw(t = photo ? 0 : video.currentTime, from = num('vStart'), to = num('vEnd')) {
    const s = source(); if (!s) return;
    const w = s.videoWidth || s.width, h = s.videoHeight || s.height, W = cv.width, H = cv.height, unit = Math.min(W, H);
    const fx = $('vEffect').value;
    let beat = 0;
    if (analyser) { analyser.getByteFrequencyData(freq); beat = (freq[1] + freq[2] + freq[3] + freq[4]) / 1020; }
    const kick = Math.max(0, beat - 0.55) * 2.2; // bass tez hone par
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    let scale = Math[$('vFit').value === 'fill' ? 'max' : 'min'](W / w, H / h), dx = 0, dy = 0;
    if (fx === 'zoom' && to > from) scale *= 1 + 0.25 * Math.min(1, Math.max(0, (t - from) / (to - from)));
    if (fx === 'beat') scale *= 1 + kick * 0.15;
    if (fx === 'shake') { scale *= 1.05; dx = (Math.random() - 0.5) * kick * unit * 0.06; dy = (Math.random() - 0.5) * kick * unit * 0.06; }
    const x = (W - w * scale) / 2 + dx, y = (H - h * scale) / 2 + dy;
    const picture = (ox = 0) => g.drawImage(s, x + ox, y, w * scale, h * scale);
    g.filter = $('vFilter').value;
    picture();
    g.filter = 'none';
    if (fx === 'rgb') {
      g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.35;
      const off = unit * (0.008 + kick * 0.03);
      g.filter = 'sepia(1) hue-rotate(310deg) saturate(6)'; picture(-off);
      g.filter = 'sepia(1) hue-rotate(140deg) saturate(6)'; picture(off);
      g.restore();
    }
    if (fx === 'flash' && kick > 0.15) { g.fillStyle = `rgba(255,255,255,${Math.min(0.6, kick * 0.6)})`; g.fillRect(0, 0, W, H); }
    if (fx === 'vignette') {
      const v = g.createRadialGradient(W / 2, H / 2, unit * 0.3, W / 2, H / 2, Math.hypot(W, H) / 2);
      v.addColorStop(0, '#0000'); v.addColorStop(1, '#000d'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    }
    if (fx === 'bars') {
      for (let i = 0; i < 32; i++) {
        const tall = (freq[i * 2] / 255) * H * 0.22 + 4;
        g.fillStyle = `hsl(${330 - i * 4.5} 100% 58% / .85)`; g.fillRect(i * W / 32 + 2, H - tall, W / 32 - 4, tall);
      }
    }
    if ($('vLogo').checked && logo.complete && logo.naturalWidth) g.drawImage(logo, W - unit * 0.2, unit * 0.03, unit * 0.17, unit * 0.17);
    const title = $('vText').value.trim();
    if (title) words(title, H - unit * 0.09, 'white', unit * 0.08);
    captions.filter(c => t >= c.from && t < c.to).forEach(c => words(c.text, H * c.pos, c.style, unit * 0.065));
    if (fx === 'fade' && to > from) {
      const dark = 1 - Math.min(1, Math.max(0, Math.min(t - from, to - t)));
      if (dark > 0) { g.fillStyle = `rgba(0,0,0,${dark})`; g.fillRect(0, 0, W, H); }
    }
  }
  function words(text, y, style, size) {
    const W = cv.width, max = W * 0.92;
    g.save();
    g.font = `900 ${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (style === 'yellow') {
      const bw = Math.min(g.measureText(text).width, max) + size * 0.8;
      g.fillStyle = '#ffd400'; g.fillRect((W - bw) / 2, y - size * 0.75, bw, size * 1.5); g.fillStyle = '#000';
    } else if (style === 'neon') {
      g.shadowColor = '#ff2d75'; g.shadowBlur = size * 0.5; g.strokeStyle = '#ff2d75'; g.lineWidth = size * 0.12; g.strokeText(text, W / 2, y, max); g.fillStyle = '#fff';
    } else {
      g.strokeStyle = '#000'; g.lineWidth = size * 0.18; g.strokeText(text, W / 2, y, max); g.fillStyle = '#fff';
    }
    g.fillText(text, W / 2, y, max);
    g.restore();
  }

  function showCaptions() {
    const list = $('cList'); list.textContent = '';
    captions.forEach((c, i) => {
      const li = document.createElement('li'), name = document.createElement('span'), del = document.createElement('button');
      name.textContent = `${c.from}s – ${c.to}s : ${c.text}`; del.textContent = '✖'; del.setAttribute('aria-label', 'Caption hatao');
      del.onclick = () => { captions.splice(i, 1); showCaptions(); draw(); };
      li.append(name, del); list.append(li);
    });
  }
  $('cAdd').onclick = () => {
    const text = $('cText').value.trim(), from = num('cFrom'), to = num('cTo');
    if (!text || !(to > from)) return status('Caption likho, aur "kab tak" wala time bada rakho.');
    captions.push({ text, from, to, style: $('cStyle').value, pos: +$('cPos').value });
    $('cText').value = ''; $('cFrom').value = to; $('cTo').value = +(to + 3).toFixed(1);
    showCaptions(); status('Caption jud gaya. Preview dabakar dekho.'); draw(from);
  };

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
    draw(start, start, end);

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
      const now = photo ? (Date.now() - began) / 1000 : video.currentTime;
      draw(now, start, end);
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
        if (pending) {
          $('vStart').value = pending.start.toFixed(1); $('vEnd').value = pending.end.toFixed(1);
          $('vRatio').value = '9:16'; $('vFit').value = 'fill';
          seek(pending.start).then(() => draw()); pending = null;
        }
        resize(); status(`Video load ho gayi: ${isFinite(video.duration) ? video.duration.toFixed(1) + ' second' : ''}`);
      };
      video.onerror = () => status('Ye video is browser me nahi khulti.');
      video.src = url;
    }
  };
  $('vMusic').onchange = e => { const f = e.target.files[0]; stop(); if (f) music.src = URL.createObjectURL(f); else music.removeAttribute('src'); };
  $('vRatio').onchange = resize;
  ['vFit', 'vFilter', 'vEffect', 'vText', 'vLogo'].forEach(id => $(id).oninput = () => draw());
  ['vOrig', 'vMusicVol'].forEach(id => $(id).oninput = volumes);
  $('vStart').onchange = () => { if (!photo && video.src) seek(num('vStart')).then(() => draw()); };
  $('vPlay').onclick = () => run(false);
  $('vStop').onclick = () => { cancelled = true; stop(); };
  $('vExport').onclick = () => run(true);
  addEventListener('hashchange', () => { if (location.hash !== '#vedit') { cancelled = true; stop(); } });
})();
