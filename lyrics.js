// Lyrics Video: gaana + lyrics se animated video
(() => {
  const $ = id => document.getElementById(id);
  const cv = $('lCanvas'), g = cv.getContext('2d'), song = new Audio(), logo = new Image(), freq = new Uint8Array(128);
  logo.src = 'logo.png';
  let photo = null, analyser = null, dest = null, timer = null, recorder = null, cancelled = false, marks = [], syncing = false;
  const status = t => $('lStatus').textContent = t;
  const lines = () => $('lText').value.split('\n').map(s => s.trim()).filter(Boolean);
  const num = id => parseFloat($(id).value) || 0;
  const dots = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), s: 0.3 + Math.random() }));
  const THEMES = { pink: ['#ff2d75', '#2a0a3d'], blue: ['#19e3ff', '#071a3d'], gold: ['#ffd400', '#3a1d00'], green: ['#3dff8b', '#032b1c'], purple: ['#b76bff', '#14043a'] };

  function setup() {
    const c = audioCtx();
    if (analyser) return;
    analyser = c.createAnalyser(); analyser.fftSize = 256; dest = c.createMediaStreamDestination();
    c.createMediaElementSource(song).connect(analyser);
    analyser.connect(c.destination); analyser.connect(dest);
  }
  const range = () => { const from = num('lFrom'); return [from, Math.min(num('lTo') || song.duration || from + 30, song.duration || Infinity)]; };
  // har line kab se kab tak: sync kiya ho to wahi, warna barabar baant do
  function schedule(all, from, to) {
    if (marks.length >= all.length) return all.map((text, i) => ({ text, start: marks[i], end: marks[i + 1] ?? to }));
    const each = (to - from) / (all.length || 1);
    return all.map((text, i) => ({ text, start: from + i * each, end: from + (i + 1) * each }));
  }

  function wrap(text, max) {
    const out = [''];
    for (const word of text.split(/\s+/)) {
      const next = (out[out.length - 1] + ' ' + word).trim();
      if (g.measureText(next).width > max && out[out.length - 1]) out.push(word); else out[out.length - 1] = next;
    }
    return out;
  }

  function background(t, beat, color, dark) {
    const W = cv.width, H = cv.height, unit = Math.min(W, H), kind = $('lBg').value;
    if (photo) {
      const k = Math.max(W / photo.width, H / photo.height) * (1.05 + beat * 0.06);
      g.drawImage(photo, (W - photo.width * k) / 2, (H - photo.height * k) / 2, photo.width * k, photo.height * k);
      g.fillStyle = '#0007'; g.fillRect(0, 0, W, H);
    } else {
      const a = t * 0.4, grad = g.createLinearGradient(W / 2 + Math.cos(a) * W / 2, 0, W / 2 - Math.cos(a) * W / 2, H);
      grad.addColorStop(0, dark); grad.addColorStop(0.55, '#08060f'); grad.addColorStop(1, dark);
      g.fillStyle = grad; g.fillRect(0, 0, W, H);
    }
    g.save();
    g.fillStyle = g.strokeStyle = color;
    if (kind === 'particles' || kind === 'snow') {
      const dir = kind === 'snow' ? 1 : -1;
      if (kind === 'snow') g.fillStyle = '#fff';
      dots.forEach(d => {
        const y = (((d.y + dir * t * 0.06 * d.s) % 1) + 1) % 1;
        g.globalAlpha = 0.3 + 0.5 * d.s / 1.3;
        g.beginPath(); g.arc((d.x + Math.sin(t + d.y * 9) * 0.02) * W, y * H, unit * 0.005 * d.s * (1 + beat * 2), 0, 7); g.fill();
      });
    } else if (kind === 'bars') {
      g.globalAlpha = 0.75;
      for (let i = 0; i < 40; i++) { const tall = freq[i * 2] / 255 * H * 0.2 + 4; g.fillRect(i * W / 40 + 2, H - tall, W / 40 - 4, tall); }
    } else if (kind === 'rings') {
      g.lineWidth = unit * 0.008;
      for (let i = 0; i < 5; i++) { const p = (t * 0.35 + i / 5) % 1; g.globalAlpha = (1 - p) * 0.6; g.beginPath(); g.arc(W / 2, H / 2, p * Math.hypot(W, H) / 2 + beat * unit * 0.05, 0, 7); g.stroke(); }
    } else if (kind === 'disc') {
      g.translate(W / 2, H * 0.24); g.rotate(t * 1.5);
      const r = unit * (0.17 + beat * 0.02);
      for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? '#111' : '#333'; g.lineWidth = r / 10; g.beginPath(); g.arc(0, 0, r - i * r / 11, 0, 7); g.stroke(); }
      if (logo.naturalWidth) g.drawImage(logo, -r * 0.45, -r * 0.45, r * 0.9, r * 0.9);
      g.strokeStyle = color; g.lineWidth = r / 18; g.beginPath(); g.arc(0, 0, r * 1.06, 0, 2); g.stroke();
    }
    g.restore();
  }

  function draw(t, from, to) {
    const W = cv.width, H = cv.height, unit = Math.min(W, H), [color, dark] = THEMES[$('lTheme').value];
    let beat = 0;
    if (analyser) { analyser.getByteFrequencyData(freq); beat = Math.max(0, (freq[1] + freq[2] + freq[3] + freq[4]) / 1020 - 0.55) * 2.2; }
    background(t, beat, color, dark);
    if ($('lLogo').checked && logo.naturalWidth) g.drawImage(logo, W - unit * 0.18, unit * 0.03, unit * 0.15, unit * 0.15);
    const title = $('lTitle').value.trim();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (title) { g.font = `700 ${unit * 0.045}px Poppins, system-ui, sans-serif`; g.fillStyle = color; g.fillText(title, W / 2, H * 0.92, W * 0.9); }

    const all = schedule(lines(), from, to), i = all.findIndex(l => t >= l.start && t < l.end);
    if (i < 0) return;
    const line = all[i], age = t - line.start, part = Math.min(1, age / Math.max(0.1, (line.end - line.start) * 0.85));
    const fx = $('lFx').value, size = unit * 0.085, inTime = Math.min(1, age / 0.35), ease = 1 - (1 - inTime) ** 3;
    g.font = `900 ${size}px Poppins, system-ui, sans-serif`;
    const rows = wrap(line.text, W * 0.86), gap = size * 1.3, cy = H * ($('lBg').value === 'disc' ? 0.6 : 0.5);
    // agli line halki si
    if (all[i + 1]) { g.save(); g.globalAlpha = 0.35; g.fillStyle = '#fff'; g.font = `600 ${size * 0.55}px Poppins, system-ui, sans-serif`; g.fillText(all[i + 1].text, W / 2, cy + rows.length * gap / 2 + size, W * 0.86); g.restore(); }
    const total = rows.join('').length;
    let done = 0;
    rows.forEach((row, r) => {
      const y = cy + (r - (rows.length - 1) / 2) * gap, width = Math.min(g.measureText(row).width, W * 0.9);
      g.save(); g.translate(W / 2, y);
      if (fx === 'fade') g.globalAlpha = inTime;
      if (fx === 'slide') { g.globalAlpha = ease; g.translate((1 - ease) * (r % 2 ? W / 2 : -W / 2), 0); }
      if (fx === 'rise') { g.globalAlpha = ease; g.translate(0, (1 - ease) * H * 0.15); }
      if (fx === 'pop') { const k = inTime < 1 ? 0.3 + 0.85 * ease : 1 + beat * 0.08; g.scale(k, k); }
      if (fx === 'spin') { g.rotate((1 - ease) * -0.8); g.scale(ease, ease); }
      if (fx === 'shake') g.translate((Math.random() - 0.5) * beat * size * 0.35, (Math.random() - 0.5) * beat * size * 0.35);
      const write = text => { g.strokeText(text, 0, 0, W * 0.9); g.fillText(text, 0, 0, W * 0.9); };
      g.strokeStyle = '#000'; g.lineWidth = size * 0.16; g.fillStyle = '#fff';
      if (fx === 'neon') { g.shadowColor = color; g.shadowBlur = size * (0.5 + beat); g.strokeStyle = color; g.lineWidth = size * 0.1; }
      if (fx === 'type') {
        const show = Math.max(0, Math.floor(total * Math.min(1, part * 1.3)) - done);
        write(row.slice(0, show));
      } else if (fx === 'karaoke') {
        write(row);
        const fill = Math.max(0, Math.min(1, (part * total - done) / row.length));
        g.beginPath(); g.rect(-width / 2, -gap / 2, width * fill, gap); g.clip();
        g.fillStyle = color; g.fillText(row, 0, 0, W * 0.9);
      } else if (fx === 'wave') {
        let x = -width / 2; g.textAlign = 'left';
        for (const [n, ch] of [...new Intl.Segmenter().segment(row)].map(s => s.segment).entries()) {
          const dy = Math.sin(t * 6 - n * 0.5) * size * 0.12;
          g.strokeText(ch, x, dy); g.fillText(ch, x, dy); x += g.measureText(ch).width;
        }
      } else write(row);
      g.restore();
      done += row.length;
    });
  }

  function resize() {
    [cv.width, cv.height] = { '9:16': [720, 1280], '16:9': [1280, 720], '1:1': [1080, 1080] }[$('lRatio').value];
    preview();
  }
  function preview() { if (!timer) { const [from, to] = range(); draw(from + 0.6, from, isFinite(to) ? to : from + 30); } }

  function stop() {
    clearInterval(timer); timer = null; song.pause(); syncing = false; $('lTap').hidden = true;
    if (recorder?.state === 'recording') recorder.stop();
  }
  async function run(mode) {
    if (!song.src) return status('Pehle gaana chuno.');
    if (!lines().length) return status('Pehle lyrics likho.');
    stop(); cancelled = false; setup();
    const [from, to] = range();
    if (!(to > from)) return status('End time, start time se bada hona chahiye.');
    song.currentTime = from;
    if (mode === 'sync') { marks = []; syncing = true; $('lTap').hidden = false; status(`Jab har line shuru ho, "Agli line" dabao. 0 / ${lines().length}`); }
    if (mode === 'export') {
      if (!cv.captureStream || !window.MediaRecorder) return status('Is browser me video export nahi hota. Chrome use karo.');
      const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const type = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find(x => MediaRecorder.isTypeSupported(x));
      const chunks = [];
      recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6000000 });
      recorder.ondataavailable = e => chunks.push(e.data);
      recorder.onstop = () => {
        if (cancelled) return status('Export roka gaya.');
        const ext = type.startsWith('video/mp4') ? 'mp4' : 'webm';
        download(new Blob(chunks, { type }), 'DJ-Ankit-Lyrics.' + ext);
        status(`✔ Video download ho gayi (${ext.toUpperCase()}).`);
      };
      recorder.start(1000);
    }
    try { await song.play(); } catch { cancelled = true; stop(); return status('Gaana chal nahi paya.'); }
    timer = setInterval(() => {
      const now = song.currentTime;
      if (syncing) { // sync ke time sirf dabayi hui line dikhao
        const all = lines(); draw(now, from, to);
        if (!marks.length) status(`Jab har line shuru ho, "Agli line" dabao. 0 / ${all.length}`);
      } else draw(now, from, to);
      if (mode === 'export') status(`Export ho raha hai... ${Math.min(100, Math.round((now - from) / (to - from) * 100))}% (page band mat karo)`);
      if (now >= to || song.ended) stop();
    }, 33);
  }

  $('lSong').onchange = e => { const f = e.target.files[0]; stop(); marks = []; if (!f) return; song.src = URL.createObjectURL(f); song.onloadedmetadata = () => { $('lFrom').value = 0; $('lTo').value = song.duration.toFixed(1); preview(); }; };
  $('lPhoto').onchange = e => { const f = e.target.files[0]; photo = null; if (!f) return preview(); const img = new Image(); img.onload = () => { photo = img; preview(); }; img.src = URL.createObjectURL(f); };
  $('lText').oninput = () => { marks = []; preview(); };
  ['lFx', 'lBg', 'lTheme', 'lTitle', 'lLogo', 'lFrom', 'lTo'].forEach(id => $(id).oninput = preview);
  $('lRatio').onchange = resize;
  $('lSync').onclick = () => run('sync');
  $('lTap').onclick = () => { if (!syncing) return; marks.push(song.currentTime); status(`${marks.length} / ${lines().length} line set`); if (marks.length >= lines().length) { syncing = false; $('lTap').hidden = true; status('✔ Sync ho gaya. Preview dekho.'); } };
  $('lPlay').onclick = () => run('play');
  $('lStop').onclick = () => { cancelled = true; stop(); };
  $('lExport').onclick = () => run('export');
  addEventListener('hashchange', () => { if (location.hash !== '#lyrics') { cancelled = true; stop(); } else preview(); });
  logo.onload = resize;
})();
