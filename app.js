// Songs library + owner upload (GitHub API)
const $id = id => document.getElementById(id);
$id('year').textContent = new Date().getFullYear();
document.querySelector('.eq').innerHTML = Array.from({ length: 24 }, (_, i) => `<i style="animation-delay:-${(i * 0.37 % 1).toFixed(2)}s;animation-duration:${0.6 + i % 5 * 0.12}s"></i>`).join('');

let songs = [];
const player = $id('player');
function showSongs() {
  const q = $id('search').value.toLowerCase(), list = $id('songList');
  list.textContent = '';
  const found = songs.filter(s => s.title.toLowerCase().includes(q));
  if (!found.length) { list.innerHTML = `<li><span>${songs.length ? 'Koi song nahi mila.' : 'Naye songs jaldi aa rahe hain!'}</span></li>`; }
  for (const s of found) {
    const li = document.createElement('li'), name = document.createElement('span'), play = document.createElement('button'), dl = document.createElement('a');
    name.textContent = s.title; play.textContent = '▶'; play.setAttribute('aria-label', 'Play ' + s.title);
    dl.textContent = '⬇'; dl.className = 'btn'; dl.href = s.url; dl.download = '';
    play.onclick = () => { list.querySelectorAll('li').forEach(x => x.classList.remove('on')); li.classList.add('on'); player.src = s.url; player.play(); };
    li.append(play, name, dl); list.append(li);
  }
}
function setSongs(data) {
  songs = data.map(s => ({ title: s.title, url: s.file.split('/').map(encodeURIComponent).join('/') }));
  showSongs();
  document.querySelectorAll('.deck select').forEach(sel => { sel.length = 1; songs.forEach(s => sel.add(new Option(s.title, s.url))); });
}
$id('search').oninput = showSongs;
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
      list.unshift({ title, file });
      await put('songs.json', await base64(new Blob([JSON.stringify(list, null, 2)])), 'Update song list', meta.sha);
    }
    status.textContent = '✔ Upload ho gaya! 1-2 minute me website par dikhega.';
    $id('upFile').value = ''; $id('upTitle').value = '';
  } catch (err) { status.textContent = '✖ ' + err.message; }
  btn.disabled = false;
};
