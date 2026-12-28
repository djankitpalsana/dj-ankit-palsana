// Shorts Maker: video ke sabse dhamakedaar hisse dhoondhta hai (awaaz ki taqat se)
(() => {
  const $ = id => document.getElementById(id);
  const video = $('sVideo'), status = t => $('sStatus').textContent = t;
  let file = null, stopAt = 0;
  const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  function findParts(buf, len) {
    const step = 0.5, size = Math.floor(buf.sampleRate * step), data = buf.getChannelData(0), power = [];
    for (let i = 0; i + size <= data.length; i += size) {
      let sum = 0; for (let j = i; j < i + size; j += 8) sum += data[j] * data[j];
      power.push(Math.sqrt(sum / (size / 8)));
    }
    const width = Math.min(power.length, Math.round(len / step)), scores = [];
    for (let i = 0; i + width <= power.length; i += 2) {
      const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
      const inside = avg(power.slice(i, i + width)), before = avg(power.slice(Math.max(0, i - 8), i));
      scores.push({ start: i * step, score: inside + Math.max(0, inside - before) * 0.5 }); // beat drop ko bonus
    }
    const picked = [];
    for (const s of scores.sort((a, b) => b.score - a.score)) {
      if (picked.every(p => Math.abs(p.start - s.start) >= len)) picked.push(s);
      if (picked.length === 5) break;
    }
    return picked;
  }

  $('sFile').onchange = e => {
    file = e.target.files[0]; $('sList').textContent = ''; status('');
    if (!file) return;
    video.src = URL.createObjectURL(file); video.hidden = false;
  };
  $('sFind').onclick = async () => {
    if (!file) return status('Pehle video chuno.');
    const btn = $('sFind'), list = $('sList');
    btn.disabled = true; list.textContent = ''; status('Dhoondh raha hai... (thoda ruko)');
    try {
      const buf = await audioCtx().decodeAudioData(await file.arrayBuffer());
      const len = Math.min(+$('sLen').value, buf.duration);
      const parts = findParts(buf, len);
      parts.forEach((p, i) => {
        const end = Math.min(buf.duration, p.start + len);
        const li = document.createElement('li'), name = document.createElement('span'), play = document.createElement('button'), make = document.createElement('button');
        name.textContent = `#${i + 1} · ${time(p.start)} – ${time(end)}`;
        play.textContent = '▶'; play.setAttribute('aria-label', 'Preview');
        make.textContent = '🎬 Short banao'; make.className = 'hot';
        play.onclick = () => { stopAt = end; video.currentTime = p.start; video.play(); video.scrollIntoView({ block: 'center' }); };
        make.onclick = () => { video.pause(); window.openShort(file, p.start, end); };
        li.append(play, name, make); list.append(li);
      });
      status('Ye hisse sabse dhamakedaar mile. ▶ se dekho, phir Short banao.');
    } catch { status('Is video ki awaaz padh nahi paye. MP4 video try karo.'); }
    btn.disabled = false;
  };
  video.ontimeupdate = () => { if (stopAt && video.currentTime >= stopAt) { video.pause(); stopAt = 0; } };
  addEventListener('hashchange', () => video.pause());
})();
