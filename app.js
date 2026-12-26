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
    const share = document.createElement('button'), art = document.createElement('img');
    share.textContent = '🔗'; share.setAttribute('aria-label', 'Share ' + s.title);
    share.onclick = () => shareLink(s.title, location.origin + location.pathname + '?song=' + s.url);
    art.src = 'logo.png'; art.alt = ''; art.className = 'art';
    li.dataset.url = s.url; li.classList.toggle('on', s.url === playing);
    play.onclick = () => { queue = found; playSong(s); };
    li.append(art, play, name, share, dl);
    for (const [icon, label, fn] of [['✏', 'Edit ', editSong], ['🗑', 'Delete ', deleteSong]]) {
      const b = document.createElement('button');
      b.textContent = icon; b.className = 'owner'; b.setAttribute('aria-label', label + s.title);
      b.onclick = () => fn(s); li.append(b);
    }
    list.append(li);
  }
}

// ---------- Player ----------
let queue = [], playing = null, shuffle = false;
function playSong(s) {
  playing = s.url; player.src = s.url; player.play().catch(() => {});
  $id('bar').hidden = false; $id('now').textContent = s.title; document.body.classList.add('has-bar');
  $id('songList').querySelectorAll('li').forEach(li => li.classList.toggle('on', li.dataset.url === playing));
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: 'DJ Ankit Palsana', artwork: [{ src: 'cover.jpg', sizes: '400x400', type: 'image/jpeg' }] });
}
function step(dir) {
  if (!queue.length) return;
  const i = queue.findIndex(s => s.url === playing);
  let n = (i + dir + queue.length) % queue.length;
  if (shuffle && queue.length > 1) do n = Math.floor(Math.random() * queue.length); while (n === i);
  playSong(queue[n]);
}
$id('next').onclick = () => step(1);
$id('prev').onclick = () => step(-1);
player.onended = () => step(1);
$id('shuffle').onclick = e => { shuffle = !shuffle; e.target.classList.toggle('hot', shuffle); e.target.setAttribute('aria-pressed', shuffle); };
if ('mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('nexttrack', () => step(1));
  navigator.mediaSession.setActionHandler('previoustrack', () => step(-1));
}
async function shareLink(title, url) {
  if (navigator.share) return navigator.share({ title, url }).catch(() => {});
  open('https://wa.me/?text=' + encodeURIComponent(title + ' ' + url), '_blank', 'noopener');
}
$id('shareSite').onclick = () => shareLink('DJ Ankit Palsana', location.origin + location.pathname);
// share wale link se aaye to wahi gaana khulo
let sharedDone = false;
function openShared() {
  const want = new URLSearchParams(location.search).get('song');
  if (!want || sharedDone) return;
  const found = songs.find(s => s.url === want || decodeURIComponent(s.url) === want);
  if (!found) return;
  sharedDone = true; queue = songs; location.hash = 'songs'; playSong(found);
}

function setSongs(data) {
  songs = data.map(s => ({ title: s.title, playlist: s.playlist, file: s.file, url: s.file.split('/').map(encodeURIComponent).join('/') }));
  showSongs();
  openShared();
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
  const playlist = $id('upList').value;
  try {
    store.set('repo', $id('ghRepo').value.trim());
    store.set('token', $id('remember').checked ? $id('ghToken').value.trim() : null);
    for (const [i, f] of files.entries()) {
      status.textContent = `Upload ho raha hai ${i + 1}/${files.length}...`;
      const title = (files.length === 1 && $id('upTitle').value.trim()) || f.name.replace(/\.mp3$/i, '');
      const file = `songs/${Date.now()}-${f.name.toLowerCase().replace(/\.mp3$/, '').replace(/[^a-z0-9]+/g, '-').slice(0, 50)}.mp3`;
      await put(file, await base64(await addCover(f, title)), 'Add song: ' + title);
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

// ---------- MP3 ke andar logo (ID3 cover photo) ----------
async function addCover(file, title) {
  const art = new Uint8Array(await (await fetch('cover.jpg')).arrayBuffer());
  let data = new Uint8Array(await file.arrayBuffer());
  if (String.fromCharCode(...data.slice(0, 3)) === 'ID3') { // purana tag hatao
    const size = data.slice(6, 10).reduce((n, b) => (n << 7) | b, 0);
    data = data.slice(10 + size + (data[5] & 16 ? 10 : 0));
  }
  const bytes = s => [...s].map(c => c.charCodeAt(0));
  const utf16 = s => [0xff, 0xfe, ...[...Array(s.length)].flatMap((_, i) => [s.charCodeAt(i) & 255, s.charCodeAt(i) >> 8])];
  const frame = (id, body) => { const n = body.length; return [...bytes(id), n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255, 0, 0, ...body]; };
  const frames = [
    ...frame('TIT2', [1, ...utf16(title)]),
    ...frame('TPE1', [0, ...bytes('DJ Ankit Palsana')]),
    ...frame('APIC', [0, ...bytes('image/jpeg'), 0, 3, 0, ...art])
  ];
  const n = frames.length, head = [...bytes('ID3'), 3, 0, 0, (n >> 21) & 127, (n >> 14) & 127, (n >> 7) & 127, n & 127];
  return new Blob([new Uint8Array(head), new Uint8Array(frames), data], { type: 'audio/mpeg' });
}

// ---------- Pages: button dabane par hi section khulta hai ----------
function showPage() {
  const id = location.hash.slice(1), page = document.querySelector(`section[id="${CSS.escape(id)}"]`);
  document.body.dataset.page = page ? id : 'home';
  document.querySelectorAll('section').forEach(s => s.classList.toggle('show', s === page));
  document.querySelector('header').classList.toggle('hide', !!page);
  document.querySelectorAll('nav div a').forEach(a => a.classList.toggle('active', a.hash === '#' + (page ? id : 'home')));
  scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', showPage);
// website kholte hi hamesha Home page
if (location.hash) window.history.replaceState(null, '', location.pathname + location.search);
showPage();

// Phone me side se swipe / back karne par seedha Home aata hai
const inSection = () => !!document.querySelector('section.show');
addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || !inSection()) return;
  e.preventDefault();
  if (a.hash === '#home') window.history.back();
  else location.replace(a.hash); // section badalne par history nahi badhti
});

// ---------- Background animation ----------
const bg = document.createElement('div');
bg.className = 'bg'; bg.setAttribute('aria-hidden', 'true');
const rand = (min, max) => (min + Math.random() * (max - min)).toFixed(2);
bg.innerHTML = '<b></b><b></b><b></b>'
  + Array.from({ length: 14 }, (_, i) => `<span style="left:${rand(0, 95)}%;font-size:${rand(16, 34)}px;animation-duration:${rand(9, 18)}s;animation-delay:-${rand(0, 18)}s">${'♪♫♬'[i % 3]}</span>`).join('')
  + '<div>' + Array.from({ length: 32 }, () => `<i style="animation-duration:${rand(0.6, 1.5)}s;animation-delay:-${rand(0, 1.5)}s"></i>`).join('') + '</div>';
document.body.prepend(bg);

// har page ka alag animation (Home wala upar hai)
const many = (n, html) => Array.from({ length: n }, (_, i) => html(i)).join('');
const timing = (min, max) => `animation-duration:${rand(min, max)}s;animation-delay:-${rand(0, max)}s`;
const wave = 'M0 50' + ' q50 -45 100 0 t100 0'.repeat(8);
bg.insertAdjacentHTML('beforeend',
  `<section-bg class="songs">${many(6, i => `<u style="animation-delay:-${i}s"></u>`)}</section-bg>`
  + `<section-bg class="videos">${many(12, () => `<s style="top:${rand(5, 90)}%;font-size:${rand(20, 56)}px;${timing(8, 18)}">▶</s>`)}</section-bg>`
  + `<section-bg class="mixer">${many(6, i => `<em style="left:${i % 2 ? rand(60, 85) : rand(-10, 20)}%;top:${i * 16}%;width:${rand(90, 200)}px;${timing(5, 12)}"></em>`)}</section-bg>`
  + `<section-bg class="editor">${many(4, i => `<svg viewBox="0 0 800 100" preserveAspectRatio="none" style="top:${18 + i * 20}%;animation-duration:${5 + i * 2}s"><path d="${wave}"/></svg>`)}</section-bg>`
  + `<section-bg class="upload">${many(18, () => `<s style="left:${rand(0, 95)}%;font-size:${rand(16, 40)}px;${timing(3, 8)}">⬆</s>`)}</section-bg>`);

// ---------- Owner mode, App install ----------
// ?owner wale link se ek baar kholo, phir is phone/PC par Upload dikhta rahega
if (new URLSearchParams(location.search).has('owner')) store.set('owner', '1');
if (new URLSearchParams(location.search).has('owner') || store.get('owner') || store.get('token')) document.body.classList.add('is-owner');
let installEvent;
const installBtn = $id('install');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) installBtn.hidden = true; // app pehle se khuli hai
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
addEventListener('appinstalled', () => installBtn.hidden = true);
installBtn.onclick = async () => {
  if (installEvent) { installEvent.prompt(); await installEvent.userChoice; installEvent = null; return; }
  const ua = navigator.userAgent;
  $id('installSteps').textContent =
    /FBAN|FBAV|Instagram|; wv\)/.test(ua) ? 'Ye page kisi doosri app ke andar khula hai. Pehle ise Chrome me kholo, phir ye button dabao.'
    : /iPhone|iPad|iPod/.test(ua) ? 'Safari me neeche Share button dabao, phir "Add to Home Screen" chuno.'
    : 'Chrome me upar ⋮ menu dabao, phir "Add to Home screen" ya "Install app" chuno. App pehle se install ho to phone ki app list me dekho.';
  $id('installHelp').showModal();
};
bg.insertAdjacentHTML('beforeend',
  `<section-bg class="about">${many(24, () => `<s style="left:${rand(0, 95)}%;top:${rand(0, 95)}%;font-size:${rand(10, 28)}px;${timing(2, 6)}">✦</s>`)}</section-bg>`
  + `<section-bg class="contact">${many(10, () => `<s style="left:${rand(0, 90)}%;font-size:${rand(18, 36)}px;${timing(8, 16)}">✉</s>`)}</section-bg>`);

// ---------- Video se MP3 ----------
let converted = [];
$id('vidFiles').onchange = async e => {
  const files = [...e.target.files], status = $id('vidStatus'), input = e.target;
  if (!files.length) return;
  input.disabled = true; converted = []; $id('vidList').textContent = ''; $id('toUpload').hidden = true;
  const failed = [];
  for (const [i, f] of files.entries()) {
    status.textContent = `MP3 ban raha hai ${i + 1}/${files.length}: ${f.name} (thoda ruko)`;
    await new Promise(ok => setTimeout(ok, 60));
    try {
      const sound = await audioCtx().decodeAudioData(await f.arrayBuffer());
      const mp3 = new File([toMp3(sound)], f.name.replace(/\.\w+$/, '') + '.mp3', { type: 'audio/mpeg' });
      converted.push(mp3);
      const li = document.createElement('li'), name = document.createElement('span'), save = document.createElement('button');
      name.textContent = mp3.name; save.textContent = '⬇ MP3'; save.onclick = () => download(mp3, mp3.name);
      li.append(name, save); $id('vidList').append(li);
    } catch { failed.push(f.name); }
  }
  status.textContent = `✔ ${converted.length} MP3 ban gayi.` + (failed.length ? ` Ye file nahi bani: ${failed.join(', ')}` : '');
  $id('toUpload').hidden = !converted.length;
  input.disabled = false;
};
$id('toUpload').onclick = () => {
  const list = new DataTransfer(); converted.forEach(f => list.items.add(f));
  $id('upFile').files = list.files;
  $id('drop').textContent = '✔ ' + converted.map(f => f.name).join(', ');
  $id('upStatus').textContent = 'Playlist select karke Upload dabao.';
  location.replace('#upload');
};
bg.insertAdjacentHTML('beforeend', `<section-bg class="vedit">${many(12, () => `<s style="left:${rand(0, 92)}%;top:${rand(5, 90)}%;font-size:${rand(16, 34)}px;${timing(2, 6)}">🎬</s>`)}</section-bg>`);
bg.insertAdjacentHTML('beforeend', `<section-bg class="convert">${many(14, () => `<s style="left:${rand(0, 92)}%;top:${rand(5, 90)}%;font-size:${rand(16, 34)}px;${timing(2, 6)}">🎵</s>`)}</section-bg>`);

// ---------- Owner: gaana edit / delete ----------
function ready() {
  if ($id('ghRepo').value.trim() && $id('ghToken').value.trim()) return true;
  alert('Pehle Upload page par repo aur token daalo.');
  location.replace('#upload');
  return false;
}
// songs.json ko GitHub se padh kar badlo aur wapas save karo
async function changeList(message, change) {
  const meta = await gh('songs.json');
  const list = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(meta.content.replace(/\n/g, '')), c => c.charCodeAt(0))));
  change(list);
  await put('songs.json', await base64(new Blob([JSON.stringify(list, null, 2)])), message, meta.sha);
  setSongs(list);
}
let managing = false;
async function manage(work, done) {
  const status = $id('manageStatus');
  if (managing) return;
  managing = true; status.textContent = 'Save ho raha hai...';
  try { await work(); status.textContent = done; }
  catch (err) { status.textContent = '✖ ' + err.message; }
  managing = false;
}
function editSong(s) {
  if (!ready()) return;
  const box = $id('editBox'), select = $id('edList2');
  select.length = 0; select.add(new Option('— Koi playlist nahi —', ''));
  PLAYLISTS.forEach(p => select.add(new Option(p, p)));
  $id('edName2').value = s.title; select.value = s.playlist || ''; box.returnValue = '';
  box.onclose = () => {
    const title = $id('edName2').value.trim();
    if (box.returnValue !== 'save' || !title) return;
    manage(() => changeList('Edit song: ' + title, list => {
      const item = list.find(x => x.file === s.file);
      if (!item) throw new Error('Gaana list me nahi mila, page refresh karo');
      item.title = title; item.playlist = select.value;
    }), '✔ Save ho gaya.');
  };
  box.showModal();
}
function deleteSong(s) {
  if (!ready() || !confirm(`"${s.title}" hamesha ke liye delete karein?`)) return;
  manage(async () => {
    await changeList('Delete song: ' + s.title, list => {
      const i = list.findIndex(x => x.file === s.file);
      if (i >= 0) list.splice(i, 1);
    });
    const info = await gh(s.file);
    await gh(s.file, { method: 'DELETE', body: JSON.stringify({ message: 'Delete file: ' + s.title, sha: info.sha }) });
  }, '✔ Gaana delete ho gaya.');
}
// phone par upar ki patti me khula hua page saamne rahe
addEventListener('hashchange', () => document.querySelector('nav a.active')?.scrollIntoView({ inline: 'center', block: 'nearest' }));

// ---------- Token yaad rakho: tick karte hi save, upload ka intezaar nahi ----------
function rememberToken() {
  const on = $id('remember').checked, repo = $id('ghRepo').value.trim(), token = $id('ghToken').value.trim();
  store.set('repo', repo || null);
  store.set('token', on && token ? token : null);
  const saved = store.get('token') === token && !!token;
  $id('rememberInfo').textContent = !on ? (token ? 'Token save nahi hai. Page band karte hi hat jayega.' : '')
    : saved ? '✔ Token is phone/PC par save ho gaya.'
    : token ? '✖ Browser save nahi kar pa raha. Private/Incognito mode band karo.'
    : 'Token daalte hi save ho jayega.';
  if (saved) document.body.classList.add('is-owner');
}
$id('remember').addEventListener('change', rememberToken);
['ghRepo', 'ghToken'].forEach(id => $id(id).addEventListener('input', rememberToken));
if (store.get('token')) $id('rememberInfo').textContent = '✔ Token is phone/PC par save hai.';
