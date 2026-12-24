// Songs library + owner upload (GitHub API)
const $id = id => document.getElementById(id);
$id('year').textContent = new Date().getFullYear();
document.querySelector('.eq').innerHTML = Array.from({ length: 24 }, (_, i) => `<i style="animation-delay:-${(i * 0.37 % 1).toFixed(2)}s;animation-duration:${0.6 + i % 5 * 0.12}s"></i>`).join('');

const PLAYLISTS = ['Hariyanvi Song', 'Rajasthani Song', 'Old Hindi Song', 'New Hindi Song', 'Panjabi Song'];
let songs = [], current = 'All';
for (const p of ['All', ...PLAYLISTS]) {
  const b = document.createElement('button');
  b.textContent = p; b.dataset.p = p;
  b.onclick = () => { current = p; showSongs(); };
  $id('tabs').append(b);
}
const player = $id('player');
function showSongs() {
  const q = $id('search').value.toLowerCase(), list = $id('songList');
  list.textContent = '';
  $id('tabs').querySelectorAll('button').forEach(b => {
    const p = b.dataset.p, n = songs.filter(s => p === 'All' || s.playlist === p).length;
    b.textContent = `${p} (${n})`; b.classList.toggle('hot', p === current); b.setAttribute('aria-pressed', p === current);
  });
  const found = songs.filter(s => (current === 'All' || s.playlist === current) && s.title.toLowerCase().includes(q));
  if (!found.length) { list.innerHTML = `<li><span>${songs.length ? 'Koi song nahi mila.' : 'Naye songs jaldi aa rahe hain!'}</span></li>`; }
  for (const s of found) {
    const li = document.createElement('li'), name = document.createElement('span'), play = document.createElement('button'), dl = document.createElement('a');
    name.textContent = s.title; play.textContent = '▶'; play.setAttribute('aria-label', 'Play ' + s.title);
    dl.textContent = '⬇'; dl.className = 'btn'; dl.href = s.url; dl.download = '';
    play.dataset.url = s.url;
    play.onclick = () => { list.querySelectorAll('li').forEach(x => x.classList.remove('on')); li.classList.add('on'); player.src = s.url; player.play(); };
    li.append(play, name, dl); list.append(li);
  }
}
function setSongs(data) {
  songs = data.map(s => ({ title: s.title, playlist: s.playlist, url: s.file.split('/').map(encodeURIComponent).join('/') }));
  showSongs();
  document.querySelectorAll('.deck select').forEach(sel => { sel.length = 1; songs.forEach(s => sel.add(new Option(s.title, s.url))); });
}
$id('search').oninput = showSongs;
// song khatam hone par playlist ka agla song
player.onended = () => {
  const b = $id('songList').querySelector('li.on')?.nextElementSibling?.querySelector('button');
  if (b) b.click();
};
fetch('songs.json?t=' + Date.now()).then(r => r.json()).then(setSongs).catch(() => setSongs([]));

// ---------- Upload ----------
const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }
};
const host = location.hostname;
const guess = host.endsWith('.github.io') ? `${host.split('.')[0]}/${location.pathname.split('/')[1] || host}` : '';
$id('ghRepo').value = store.get('repo') || guess;
$id('ghToken').value = store.get('token') || '';
$id('remember').checked = !!store.get('token');

async function gh(path, options = {}) {
  const res = await fetch(`https://api.github.com/repos/${$id('ghRepo').value.trim()}/contents/${path}`, {
    cache: 'no-store', ...options,
    headers: { Authorization: 'Bearer ' + $id('ghToken').value.trim(), Accept: 'application/vnd.github+json' }
  });
  if (!res.ok) throw new Error({ 401: 'Token galat ya expire hai', 403: 'Token ko Contents: Read and write permission do', 404: 'Repo nahi mila (ya token ko access nahi)' }[res.status] || 'GitHub error ' + res.status);
  return res.json();
}
const base64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
const put = (path, content, message, sha) => gh(path, { method: 'PUT', body: JSON.stringify({ message, content, sha }) });

$id('upForm').onsubmit = async e => {
  e.preventDefault();
  const files = [...$id('upFile').files], status = $id('upStatus'), btn = $id('upBtn');
  if (files.some(f => f.size > 25 * 1024 * 1024)) return status.textContent = 'Har file 25 MB se chhoti honi chahiye.';
  btn.disabled = true;
  const playlist = $id('upList').value;
  try {
    store.set('repo', $id('ghRepo').value.trim());
    store.set('token', $id('remember').checked ? $id('ghToken').value.trim() : null);
    for (const [i, f] of files.entries()) {
      status.textContent = `Upload ho raha hai ${i + 1}/${files.length}...`;
      const title = (files.length === 1 && $id('upTitle').value.trim()) || f.name.replace(/\.mp3$/i, '');
      const file = `songs/${Date.now()}-${f.name.toLowerCase().replace(/\.mp3$/, '').replace(/[^a-z0-9]+/g, '-').slice(0, 50)}.mp3`;
      await put(file, await base64(f), 'Add song: ' + title);
      const meta = await gh('songs.json');
      const list = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(meta.content.replace(/\n/g, '')), c => c.charCodeAt(0))));
      list.unshift({ title, file, playlist });
      await put('songs.json', await base64(new Blob([JSON.stringify(list, null, 2)])), 'Update song list', meta.sha);
    }
    status.textContent = '✔ Upload ho gaya! 1-2 minute me website par dikhega.';
    $id('upFile').value = ''; $id('drop').textContent = '🎵 MP3 yahan drag & drop karo, ya neeche se file chuno'; $id('upTitle').value = '';
  } catch (err) { status.textContent = '✖ ' + err.message; }
  btn.disabled = false;
};

// ---------- Channel logo ----------
$id('logoFile').onchange = async e => {
  const f = e.target.files[0], status = $id('upStatus');
  if (!f) return;
  if (!$id('ghRepo').value || !$id('ghToken').value) return status.textContent = 'Pehle repo aur token bharo, phir logo chuno.';
  status.textContent = 'Logo upload ho raha hai...';
  try {
    const img = await createImageBitmap(f), c = document.createElement('canvas'), side = Math.min(img.width, img.height);
    c.width = c.height = 400;
    c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 400, 400);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
    const old = await gh('logo.png').catch(() => ({}));
    await put('logo.png', await base64(blob), 'Update logo', old.sha);
    status.textContent = '✔ Logo lag gaya! 1-2 minute me dikhega.';
  } catch (err) { status.textContent = '✖ ' + err.message; }
  e.target.value = '';
};

// ---------- Drag & drop ----------
const drop = $id('drop'), form = $id('upForm');
['dragover', 'drop'].forEach(t => addEventListener(t, e => e.preventDefault()));
form.ondragover = () => drop.classList.add('over');
form.ondragleave = e => { if (!form.contains(e.relatedTarget)) drop.classList.remove('over'); };
form.ondrop = e => {
  drop.classList.remove('over');
  const mp3 = new DataTransfer();
  [...e.dataTransfer.files].filter(f => /\.mp3$/i.test(f.name)).forEach(f => mp3.items.add(f));
  if (!mp3.files.length) return $id('upStatus').textContent = 'Sirf MP3 file drop karo.';
  $id('upFile').files = mp3.files;
  drop.textContent = '✔ ' + [...mp3.files].map(f => f.name).join(', ');
  $id('upStatus').textContent = 'Ab playlist select karke Upload dabao.';
};
$id('upFile').addEventListener('change', () => drop.textContent = '🎵 MP3 yahan drag & drop karo, ya neeche se file chuno');

// ---------- Latest YouTube videos ----------
async function loadVideos() {
  // raw link se nayi list turant milti hai, local file backup hai
  const urls = ['https://raw.githubusercontent.com/djankitpalsana/dj-ankit-palsana/main/videos.json', 'videos.json'];
  for (const url of urls) {
    try {
      const res = await fetch(url + '?t=' + Date.now());
      if (!res.ok) continue;
      const videos = await res.json();
      if (!videos.length) continue;
      const frame = document.querySelector('.video iframe');
      const embed = id => `https://www.youtube.com/embed/${encodeURIComponent(id)}`;
      frame.src = embed(videos[0].id);
      for (const v of videos) {
        const b = document.createElement('button'), img = document.createElement('img'), title = document.createElement('span');
        img.src = `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/mqdefault.jpg`; img.alt = ''; img.loading = 'lazy';
        title.textContent = v.title;
        b.onclick = () => { frame.src = embed(v.id) + '?autoplay=1'; frame.scrollIntoView({ block: 'center' }); };
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        b.append(img, title); $id('videoList').append(b);
      }
      return;
    } catch {}
  }
}
loadVideos();
