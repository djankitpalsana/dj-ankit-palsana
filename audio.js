// DJ Mixer + Song Editor (Web Audio API)
let ctx, master;
function audioCtx() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.connect(ctx.destination); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function toWav(buf) {
  const ch = buf.numberOfChannels, len = buf.length * ch * 2, v = new DataView(new ArrayBuffer(44 + len));
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + len, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, ch, true); v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * ch * 2, true);
  v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, len, true);
  const data = [...Array(ch)].map((_, c) => buf.getChannelData(c));
  let o = 44;
  for (let i = 0; i < buf.length; i++) for (let c = 0; c < ch; c++, o += 2) v.setInt16(o, Math.max(-1, Math.min(1, data[c][i])) * 32767, true);
  return new Blob([v], { type: 'audio/wav' });
}
function toMp3(buf) {
  const ch = Math.min(2, buf.numberOfChannels), enc = new lamejs.Mp3Encoder(ch, buf.sampleRate, 192), out = [];
  const pcm = [...Array(ch)].map((_, c) => Int16Array.from(buf.getChannelData(c), s => Math.max(-1, Math.min(1, s)) * 32767));
  for (let i = 0; i < buf.length; i += 1152) {
    const d = enc.encodeBuffer(...pcm.map(p => p.subarray(i, i + 1152)));
    if (d.length) out.push(new Uint8Array(d));
  }
  out.push(new Uint8Array(enc.flush()));
  return new Blob(out, { type: 'audio/mpeg' });
}

// ---------- Mixer ----------
const decks = ['A', 'B'].map(name => {
  const el = document.createElement('div'); el.className = 'deck';
  el.innerHTML = `<h3>Deck ${name}</h3><input type="file" accept="audio/*" aria-label="Deck ${name} file">
  <select aria-label="Deck ${name} library"><option value="">— ya library se chuno —</option></select><div class="disc"></div>
  <input type="range" class="seek" min="0" max="1000" value="0" aria-label="Seek"><div class="time hint">0:00 / 0:00</div>
  <button class="play hot">▶ Play</button><button class="cueSet">Set Cue</button><button class="cue">Go Cue</button><button class="loop">Loop 4s</button>
  <label>Volume<input type="range" data-k="vol" min="0" max="1" step="0.01" value="0.9"></label>
  <label>Tempo / Pitch<input type="range" data-k="rate" min="0.75" max="1.25" step="0.005" value="1"></label>
  <label>Bass<input type="range" data-k="low" min="-30" max="12" value="0"></label>
  <label>Mid<input type="range" data-k="mid" min="-30" max="12" value="0"></label>
  <label>Treble<input type="range" data-k="high" min="-30" max="12" value="0"></label>
  <label>Filter (low ↔ high pass)<input type="range" data-k="filter" min="-1" max="1" step="0.01" value="0"></label>`;
  document.getElementById('decks').append(el);
  const audio = new Audio(); audio.preservesPitch = false;
  const d = { el, audio, cue: 0, loop: null, nodes: null };
  const $ = s => el.querySelector(s);
  const val = k => +$(`[data-k=${k}]`).value;
  d.connect = () => {
    const c = audioCtx(); if (d.nodes) return;
    const eq = (type, f) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; return n; };
    const n = d.nodes = { low: eq('lowshelf', 200), mid: eq('peaking', 1000), high: eq('highshelf', 4000), filter: eq('allpass', 1000), vol: c.createGain(), x: c.createGain() };
    c.createMediaElementSource(audio).connect(n.low).connect(n.mid).connect(n.high).connect(n.filter).connect(n.vol).connect(n.x).connect(master);
    d.apply(); crossfade();
  };
  d.apply = () => {
    audio.playbackRate = val('rate'); const n = d.nodes; if (!n) return;
    ['low', 'mid', 'high'].forEach(k => n[k].gain.value = val(k));
    n.vol.gain.value = val('vol');
    const f = val('filter');
    n.filter.type = f < -0.02 ? 'lowpass' : f > 0.02 ? 'highpass' : 'allpass';
    n.filter.frequency.value = f < 0 ? 20000 * Math.pow(0.01, -f) : 20 * Math.pow(250, f);
  };
  d.load = url => { audio.src = url; d.cue = 0; d.loop = null; $('.loop').classList.remove('hot'); d.apply(); };
  el.querySelectorAll('[data-k]').forEach(r => r.oninput = d.apply);
  $('[type=file]').onchange = e => e.target.files[0] && d.load(URL.createObjectURL(e.target.files[0]));
  $('select').onchange = e => e.target.value && d.load(e.target.value);
  $('.play').onclick = () => { if (!audio.src) return alert('Pehle song load karo'); d.connect(); audio.paused ? audio.play() : audio.pause(); };
  $('.cueSet').onclick = () => d.cue = audio.currentTime;
  $('.cue').onclick = () => audio.currentTime = d.cue;
  $('.loop').onclick = e => { d.loop = d.loop === null ? audio.currentTime : null; e.target.classList.toggle('hot', d.loop !== null); };
  $('.seek').oninput = e => { if (audio.duration) audio.currentTime = e.target.value / 1000 * audio.duration; };
  audio.onplay = audio.onpause = () => { el.classList.toggle('playing', !audio.paused); $('.play').textContent = audio.paused ? '▶ Play' : '❚❚ Pause'; };
  const fmt = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';
  audio.ontimeupdate = () => {
    if (d.loop !== null && audio.currentTime >= d.loop + 4) audio.currentTime = d.loop;
    $('.seek').value = audio.currentTime / audio.duration * 1000 || 0;
    $('.time').textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;
  };
  return d;
});
const xf = document.getElementById('xfade');
function crossfade() {
  const x = +xf.value;
  decks.forEach((d, i) => d.nodes && (d.nodes.x.gain.value = Math.cos((i ? 1 - x : x) * Math.PI / 2)));
}
xf.oninput = crossfade;
let fading;
document.getElementById('auto').onclick = () => {
  clearInterval(fading);
  const from = +xf.value, to = from < 0.5 ? 1 : 0, start = Date.now(), next = decks[to].audio;
  if (next.src) { decks[to].connect(); next.play(); }
  fading = setInterval(() => { const p = Math.min(1, (Date.now() - start) / 8000); xf.value = from + (to - from) * p; crossfade(); if (p === 1) clearInterval(fading); }, 50);
};
let recorder;
document.getElementById('rec').onclick = e => {
  const btn = e.target, info = document.getElementById('recInfo');
  if (recorder?.state === 'recording') return recorder.stop();
  const c = audioCtx(), dest = c.createMediaStreamDestination(), chunks = [];
  master.connect(dest);
  recorder = new MediaRecorder(dest.stream);
  recorder.ondataavailable = ev => chunks.push(ev.data);
  recorder.onstop = async () => {
    master.disconnect(dest); btn.textContent = '● Record Mix'; info.textContent = 'MP3 ban raha hai...';
    const blob = new Blob(chunks, { type: recorder.mimeType });
    try { download(toMp3(await c.decodeAudioData(await blob.arrayBuffer())), 'DJ-Ankit-Mix.mp3'); }
    catch { download(blob, 'DJ-Ankit-Mix.' + (blob.type.includes('mp4') ? 'm4a' : 'webm')); }
    info.textContent = 'Mix download ho gaya ✔';
  };
  recorder.start(); btn.textContent = '■ Stop & Save'; info.textContent = 'Recording chalu hai...';
};

// ---------- Editor ----------
let buf, sel = [0, 0], history = [], src, edName = 'song';
const cv = document.getElementById('wave'), g = cv.getContext('2d'), info = document.getElementById('edInfo');
function draw() {
  g.clearRect(0, 0, cv.width, cv.height); if (!buf) return;
  const data = buf.getChannelData(0), step = buf.length / cv.width, x = t => t / buf.duration * cv.width;
  g.fillStyle = '#ff2d7544'; g.fillRect(x(sel[0]), 0, x(sel[1]) - x(sel[0]), cv.height);
  g.fillStyle = '#19e3ff';
  for (let i = 0; i < cv.width; i++) {
    let m = 0; for (let j = Math.floor(i * step); j < (i + 1) * step; j += 16) m = Math.max(m, Math.abs(data[j] || 0));
    g.fillRect(i, (1 - m) * cv.height / 2, 1, m * cv.height || 1);
  }
  info.textContent = `Length ${buf.duration.toFixed(1)}s` + (sel[1] > sel[0] ? ` · Selected ${sel[0].toFixed(1)}s – ${sel[1].toFixed(1)}s` : ' · kuch select nahi (poora song)');
}
let dragFrom = null;
const at = e => { const r = cv.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * buf.duration; };
cv.onpointerdown = e => { if (!buf) return; cv.setPointerCapture(e.pointerId); dragFrom = at(e); sel = [dragFrom, dragFrom]; draw(); };
cv.onpointermove = e => { if (dragFrom === null) return; const t = at(e); sel = [Math.min(t, dragFrom), Math.max(t, dragFrom)]; draw(); };
cv.onpointerup = cv.onpointercancel = () => dragFrom = null;
document.getElementById('edFile').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  info.textContent = 'Load ho raha hai...';
  try { buf = await audioCtx().decodeAudioData(await f.arrayBuffer()); }
  catch { info.textContent = 'Ye file open nahi hui.'; return; }
  edName = f.name.replace(/\.\w+$/, ''); sel = [0, 0]; history = []; draw();
};
const make = len => audioCtx().createBuffer(buf.numberOfChannels, Math.max(1, len), buf.sampleRate);
function mapSamples(a, b, fn) {
  const out = make(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = out.getChannelData(c); d.set(buf.getChannelData(c));
    for (let i = a; i < b; i++) d[i] = fn(d[i], (i - a) / (b - a));
  }
  return out;
}
async function render(rate, fx, tail = 0) {
  const off = new OfflineAudioContext(buf.numberOfChannels, Math.ceil((buf.duration / rate + tail) * buf.sampleRate), buf.sampleRate);
  const s = off.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; fx(off, s); s.start();
  return off.startRendering();
}
function stop() { try { src?.stop(); } catch {} }
const ops = {
  play() { stop(); src = audioCtx().createBufferSource(); src.buffer = buf; src.connect(ctx.destination); const has = sel[1] - sel[0] > 0.05; src.start(0, has ? sel[0] : 0, has ? sel[1] - sel[0] : buf.duration); },
  wav() { download(toWav(buf), edName + '-edit.wav'); },
  mp3() { if (!window.lamejs) return alert('MP3 library load nahi hui, WAV use karo'); info.textContent = 'MP3 ban raha hai...'; setTimeout(() => { download(toMp3(buf), edName + '-edit.mp3'); draw(); }, 50); }
};
async function edit(op) {
  const has = sel[1] - sel[0] > 0.05, a = has ? Math.floor(sel[0] * buf.sampleRate) : 0, b = has ? Math.floor(sel[1] * buf.sampleRate) : buf.length;
  if ((op === 'trim' || op === 'cut') && !has) return alert('Pehle waveform par drag karke select karo'), null;
  if (op === 'trim' || op === 'cut') {
    const out = make(op === 'trim' ? b - a : buf.length - (b - a));
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const s = buf.getChannelData(c), d = out.getChannelData(c);
      if (op === 'trim') d.set(s.subarray(a, b)); else if (b - a < buf.length) { d.set(s.subarray(0, a)); d.set(s.subarray(b), a); }
    }
    return out;
  }
  if (op === 'fadein') return mapSamples(a, has ? b : Math.min(buf.length, buf.sampleRate * 5), (s, p) => s * p);
  if (op === 'fadeout') return mapSamples(has ? a : Math.max(0, buf.length - buf.sampleRate * 5), b, (s, p) => s * (1 - p));
  if (op === 'louder') return mapSamples(a, b, s => Math.max(-1, Math.min(1, s * 1.25)));
  if (op === 'softer') return mapSamples(a, b, s => s * 0.8);
  if (op === 'normalize') {
    let peak = 0; for (let c = 0; c < buf.numberOfChannels; c++) for (const s of buf.getChannelData(c)) peak = Math.max(peak, Math.abs(s));
    return peak ? mapSamples(0, buf.length, s => s * 0.98 / peak) : null;
  }
  if (op === 'reverse') { const out = mapSamples(0, 0, s => s); for (let c = 0; c < buf.numberOfChannels; c++) out.getChannelData(c).subarray(a, b).reverse(); return out; }
  if (op === 'nightcore') return render(1.15, (o, s) => s.connect(o.destination));
  if (op === 'bass') return render(1, (o, s) => { const f = o.createBiquadFilter(), k = o.createDynamicsCompressor(); f.type = 'lowshelf'; f.frequency.value = 150; f.gain.value = 9; s.connect(f).connect(k).connect(o.destination); });
  if (op === 'echo') return render(1, (o, s) => { const dl = o.createDelay(), fb = o.createGain(); dl.delayTime.value = 0.28; fb.gain.value = 0.4; s.connect(o.destination); s.connect(dl); dl.connect(fb).connect(dl); dl.connect(o.destination); }, 2);
  if (op === 'slowed') return render(0.85, (o, s) => {
    const ir = o.createBuffer(2, o.sampleRate * 2.5, o.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
    const rv = o.createConvolver(), wet = o.createGain(), dry = o.createGain(); rv.buffer = ir; wet.gain.value = 0.3; dry.gain.value = 0.8;
    s.connect(dry).connect(o.destination); s.connect(rv).connect(wet).connect(o.destination);
  }, 2.5);
}
let busy = false;
document.querySelector('.tools').onclick = async e => {
  const op = e.target.dataset.op; if (!op || busy) return;
  if (op === 'stop') return stop();
  if (!buf) return alert('Pehle song load karo');
  if (ops[op]) return ops[op]();
  stop(); busy = true;
  try {
    if (op === 'undo') { if (history.length) { buf = history.pop(); sel = [0, 0]; } }
    else {
      info.textContent = 'Processing...';
      const out = await edit(op);
      if (out) { history.push(buf); if (history.length > 5) history.shift(); if (out.length !== buf.length) sel = [0, 0]; buf = out; }
    }
  } finally { busy = false; draw(); }
};
