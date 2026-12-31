// Language option: Hinglish (asli text), Hindi, English. Har line: [asli, हिंदी, English]
(() => {
  const T = [
    ['Home', 'होम'], ['Songs', 'गाने'], ['Videos', 'वीडियो'], ['Mixer', 'मिक्सर'], ['DJ Mixer', 'DJ मिक्सर'], ['Song Editor', 'गाना एडिटर'], ['Video Editor', 'वीडियो एडिटर'], ['Video→MP3', 'वीडियो→MP3'], ['About', 'परिचय'], ['Contact', 'संपर्क'], ['Upload', 'अपलोड'],
    ['Remix • Mixing • Editing', 'रीमिक्स • मिक्सिंग • एडिटिंग'], ['▶ Subscribe on YouTube', '▶ YouTube पर सब्सक्राइब करें'], ['📲 App Install', '📲 ऐप इंस्टॉल'],
    ['Playlists', 'प्लेलिस्ट'], ['Playlist', 'प्लेलिस्ट'], ['All', 'सभी'], ['Hariyanvi Song', 'हरियाणवी गाने', 'Haryanvi Songs'], ['Rajasthani Song', 'राजस्थानी गाने', 'Rajasthani Songs'], ['Old Hindi Song', 'पुराने हिंदी गाने', 'Old Hindi Songs'], ['New Hindi Song', 'नए हिंदी गाने', 'New Hindi Songs'], ['Panjabi Song', 'पंजाबी गाने', 'Punjabi Songs'],
    ['Song search karo...', 'गाना खोजें...', 'Search songs...'], ['Koi song nahi mila.', 'कोई गाना नहीं मिला।', 'No songs found.'], ['Naye songs jaldi aa rahe hain!', 'नए गाने जल्द आ रहे हैं!', 'New songs are coming soon!'],
    ['Latest Videos', 'नए वीडियो'],
    ['Dono deck me song load karo, crossfader se mix karo, Record dabake apna mix save karo.', 'दोनों डेक में गाना लोड करें, क्रॉसफेडर से मिक्स करें और Record दबाकर अपना मिक्स सेव करें।', 'Load a song in both decks, mix with the crossfader and press Record to save your mix.'],
    ['— ya library se chuno —', '— या लाइब्रेरी से चुनें —', '— or choose from library —'], ['Crossfader (A ↔ B)', 'क्रॉसफेडर (A ↔ B)'], ['Auto Fade (8 sec)', 'ऑटो फेड (8 सेकंड)'], ['● Record Mix', '● मिक्स रिकॉर्ड करें'], ['■ Stop & Save', '■ रोकें और सेव करें'],
    ['Volume', 'आवाज़'], ['Tempo / Pitch', 'टेम्पो / पिच'], ['Bass', 'बेस'], ['Mid', 'मिड'], ['Treble', 'ट्रेबल'], ['Filter (low ↔ high pass)', 'फ़िल्टर (लो ↔ हाई पास)'],
    ['MP3 load karo, waveform par drag karke hissa select karo, phir edit karo.', 'MP3 लोड करें, वेवफ़ॉर्म पर खींचकर हिस्सा चुनें, फिर एडिट करें।', 'Load an MP3, drag on the waveform to select a part, then edit.'],
    ['✂ Trim (selection rakho)', '✂ ट्रिम (चुना हिस्सा रखें)', '✂ Trim (keep selection)'], ['Cut (selection hatao)', 'कट (चुना हिस्सा हटाएँ)', 'Cut (remove selection)'],
    ['Upload (sirf Owner)', 'अपलोड (सिर्फ़ मालिक)', 'Upload (Owner only)'], ['Select Playlist', 'प्लेलिस्ट चुनें'], ['— Select Playlist —', '— प्लेलिस्ट चुनें —'], ['— Koi playlist nahi —', '— कोई प्लेलिस्ट नहीं —', '— No playlist —'],
    ['Song ka naam (ek file ke liye)', 'गाने का नाम (एक फ़ाइल के लिए)', 'Song name (for a single file)'], ['🎵 MP3 yahan drag & drop karo, ya neeche se file chuno', '🎵 MP3 यहाँ खींचकर छोड़ें, या नीचे से फ़ाइल चुनें', '🎵 Drag and drop MP3 here, or choose a file below'],
    ['Remember token on this device', 'इस डिवाइस पर टोकन याद रखें'], ['⬆ Upload karo', '⬆ अपलोड करें', '⬆ Upload'],
    ['Video kaato, gaana lagao, naam aur logo jodo. Photo + MP3 se bhi video ban sakti hai.', 'वीडियो काटें, गाना लगाएँ, नाम और लोगो जोड़ें। फ़ोटो + MP3 से भी वीडियो बन सकती है।', 'Trim video, add music, your name and logo. You can also make a video from a photo + MP3.'],
    ['Video ya photo', 'वीडियो या फ़ोटो', 'Video or photo'], ['Gaana / MP3 (optional)', 'गाना / MP3 (वैकल्पिक)', 'Song / MP3 (optional)'], ['Start (second)', 'शुरू (सेकंड)'], ['End (second)', 'अंत (सेकंड)'], ['Size', 'साइज़'], ['Original', 'असली'], ['Fit', 'फ़िट'], ['Poora dikhao', 'पूरा दिखाएँ', 'Show whole'], ['Screen bharo (crop)', 'स्क्रीन भरें (क्रॉप)', 'Fill screen (crop)'], ['Filter', 'फ़िल्टर'], ['Effect', 'इफ़ेक्ट'], ['Koi nahi', 'कोई नहीं', 'None'], ['Speed', 'स्पीड'],
    ['Video ki awaaz', 'वीडियो की आवाज़', 'Video volume'], ['Gaane ki awaaz', 'गाने की आवाज़', 'Music volume'], ['Video par likhne wala naam / text', 'वीडियो पर लिखने वाला नाम / टेक्स्ट', 'Name / text to show on video'], ['Channel logo lagao', 'चैनल लोगो लगाएँ', 'Add channel logo'],
    ['Caption', 'कैप्शन'], ['Caption likho', 'कैप्शन लिखें', 'Write a caption'], ['Kab se (second)', 'कब से (सेकंड)', 'From (second)'], ['Kab tak (second)', 'कब तक (सेकंड)', 'To (second)'], ['Style', 'स्टाइल'], ['Jagah', 'जगह', 'Position'], ['Neeche', 'नीचे', 'Bottom'], ['Beech me', 'बीच में', 'Middle'], ['Upar', 'ऊपर', 'Top'], ['＋ Caption jodo', '＋ कैप्शन जोड़ें', '＋ Add caption'], ['▶ Preview', '▶ प्रीव्यू'], ['⬇ Video Export', '⬇ वीडियो एक्सपोर्ट'],
    ['Video se MP3', 'वीडियो से MP3', 'Video to MP3'], ['Apni video file chuno (ek ya kai). MP3 aapke phone/PC me hi banti hai.', 'अपनी वीडियो फ़ाइल चुनें (एक या कई)। MP3 आपके फ़ोन/PC में ही बनती है।', 'Choose your video files (one or more). The MP3 is made on your own phone/PC.'], ['⬆ Sab MP3 Upload me bhejo', '⬆ सभी MP3 अपलोड में भेजें', '⬆ Send all MP3s to Upload'],
    ['DJ Ankit Palsana Rajasthani, Hariyanvi, Old Hindi, New Hindi aur Panjabi gaano ke DJ remix banate hain.', 'DJ Ankit Palsana राजस्थानी, हरियाणवी, पुराने हिंदी, नए हिंदी और पंजाबी गानों के DJ रीमिक्स बनाते हैं।', 'DJ Ankit Palsana makes DJ remixes of Rajasthani, Haryanvi, old Hindi, new Hindi and Punjabi songs.'],
    ['Naye remix aur dance mix sabse pehle YouTube channel par aate hain.', 'नए रीमिक्स और डांस मिक्स सबसे पहले YouTube चैनल पर आते हैं।', 'New remixes and dance mixes arrive first on the YouTube channel.'],
    ['Naye remix, sujhav aur song request ke liye YouTube par comment karo.', 'नए रीमिक्स, सुझाव और गाने की फ़रमाइश के लिए YouTube पर कमेंट करें।', 'Comment on YouTube for new remixes, suggestions and song requests.'],
    ['▶ YouTube Channel', '▶ YouTube चैनल'], ['🔗 Website share karo', '🔗 वेबसाइट शेयर करें', '🔗 Share website'], ['Privacy Policy', 'प्राइवेसी पॉलिसी'], ['Privacy', 'प्राइवेसी'],
    ['Gaana edit karo', 'गाना एडिट करें', 'Edit song'], ['Naam', 'नाम', 'Name'], ['✔ Save', '✔ सेव करें'], ['Cancel', 'रद्द करें'],
    ['App kaise install karein', 'ऐप कैसे इंस्टॉल करें', 'How to install the app'], ['Theek hai', 'ठीक है', 'OK'],
    ['Ye page kisi doosri app ke andar khula hai. Pehle ise Chrome me kholo, phir ye button dabao.', 'यह पेज किसी दूसरी ऐप के अंदर खुला है। पहले इसे Chrome में खोलें, फिर यह बटन दबाएँ।', 'This page is open inside another app. Open it in Chrome first, then press this button.'],
    ['Safari me neeche Share button dabao, phir "Add to Home Screen" chuno.', 'Safari में नीचे Share बटन दबाएँ, फिर "Add to Home Screen" चुनें।', 'In Safari tap the Share button, then choose "Add to Home Screen".'],
    ['Chrome me upar ⋮ menu dabao, phir "Add to Home screen" ya "Install app" chuno. App pehle se install ho to phone ki app list me dekho.', 'Chrome में ऊपर ⋮ मेन्यू दबाएँ, फिर "Add to Home screen" या "Install app" चुनें। ऐप पहले से इंस्टॉल हो तो फ़ोन की ऐप लिस्ट में देखें।', 'In Chrome open the ⋮ menu, then choose "Add to Home screen" or "Install app". If it is already installed, look in your phone\'s app list.'],
    // Shorts Maker, Lyrics Video
    ['Shorts Maker', 'शॉर्ट्स मेकर', 'Shorts Maker'],
    ['Lyrics Video', 'लिरिक्स वीडियो', 'Lyrics Video'],
    ['Apni video chuno. Sabse tez aur dhamakedaar hisse khud mil jayenge.', 'अपनी वीडियो चुनें। सबसे तेज़ और धमाकेदार हिस्से खुद मिल जाएंगे।', 'Choose your video. The loudest, most energetic parts are found for you.'],
    ['Short kitni lambi', 'शॉर्ट कितना लंबा', 'Short length'],
    ['15 second', '15 सेकंड', '15 seconds'],
    ['30 second', '30 सेकंड', '30 seconds'],
    ['60 second', '60 सेकंड', '60 seconds'],
    ['🔍 Best hisse dhoondo', '🔍 बेस्ट हिस्से खोजें', '🔍 Find best parts'],
    ['🎬 Short banao', '🎬 शॉर्ट बनाएँ', '🎬 Make Short'],
    ['Pehle video chuno.', 'पहले वीडियो चुनें।', 'Choose a video first.'],
    ['Dhoondh raha hai... (thoda ruko)', 'खोज रहा है... (थोड़ा रुकें)', 'Searching... (please wait)'],
    ['Ye hisse sabse dhamakedaar mile. ▶ se dekho, phir Short banao.', 'ये हिस्से सबसे धमाकेदार मिले। ▶ से देखें, फिर शॉर्ट बनाएँ।', 'These are the most energetic parts. Preview with ▶, then make your Short.'],
    ['Is video ki awaaz padh nahi paye. MP4 video try karo.', 'इस वीडियो की आवाज़ नहीं पढ़ पाए। MP4 वीडियो आज़माएँ।', 'Could not read the audio of this video. Try an MP4.'],
    ['Gaana chuno, lyrics likho (har line alag), effect chuno aur video download karo.', 'गाना चुनें, लिरिक्स लिखें (हर लाइन अलग), इफ़ेक्ट चुनें और वीडियो डाउनलोड करें।', 'Choose a song, type the lyrics (one line each), pick effects and download the video.'],
    ['Gaana / MP3', 'गाना / MP3', 'Song / MP3'],
    ['Background photo (optional)', 'बैकग्राउंड फ़ोटो (वैकल्पिक)', 'Background photo (optional)'],
    ['Har line me lyrics ki ek line likho', 'हर लाइन में लिरिक्स की एक लाइन लिखें', 'Type one lyric line per row'],
    ['Gaane ka naam (neeche dikhega)', 'गाने का नाम (नीचे दिखेगा)', 'Song name (shown at the bottom)'],
    ['Text effect', 'टेक्स्ट इफ़ेक्ट', 'Text effect'],
    ['Background effect', 'बैकग्राउंड इफ़ेक्ट', 'Background effect'],
    ['Color', 'रंग', 'Colour'],
    ['Neeche se upar', 'नीचे से ऊपर', 'Rise up'],
    ['⏱ Lyrics Sync karo', '⏱ लिरिक्स सिंक करें', '⏱ Sync lyrics'],
    ['Agli line ⏭', 'अगली लाइन ⏭', 'Next line ⏭'],
    ['Pehle gaana chuno.', 'पहले गाना चुनें।', 'Choose a song first.'],
    ['Pehle lyrics likho.', 'पहले लिरिक्स लिखें।', 'Type the lyrics first.'],
    ['✔ Sync ho gaya. Preview dekho.', '✔ सिंक हो गया। प्रीव्यू देखें।', '✔ Synced. Check the preview.'],
    ['Gaana chal nahi paya.', 'गाना नहीं चल पाया।', 'The song could not play.'],
    // messages
    ['GitHub ne token reject kiya (401). Naya token banao aur copy button se copy karo.', 'GitHub ने टोकन अस्वीकार किया (401)। नया टोकन बनाएँ और copy बटन से कॉपी करें।', 'GitHub rejected the token (401). Create a new token and copy it with the copy button.'],
    ['Ye GitHub token nahi hai. Token github_pat_ se shuru hota hai.', 'यह GitHub टोकन नहीं है। टोकन github_pat_ से शुरू होता है।', 'This is not a GitHub token. A token starts with github_pat_.'], ['Token ko Contents: Read and write permission do', 'टोकन को Contents: Read and write परमिशन दें', 'Give the token Contents: Read and write permission'], ['Repo nahi mila (ya token ko access nahi)', 'Repo नहीं मिला (या टोकन को एक्सेस नहीं)', 'Repo not found (or token has no access)'],
    ['Har file 25 MB se chhoti honi chahiye.', 'हर फ़ाइल 25 MB से छोटी होनी चाहिए।', 'Each file must be smaller than 25 MB.'], ['✔ Upload ho gaya! 1-2 minute me website par dikhega.', '✔ अपलोड हो गया! 1-2 मिनट में वेबसाइट पर दिखेगा।', '✔ Uploaded! It will appear on the website in 1-2 minutes.'], ['Sirf MP3 file drop karo.', 'सिर्फ़ MP3 फ़ाइल डालें।', 'Drop MP3 files only.'], ['Ab playlist select karke Upload dabao.', 'अब प्लेलिस्ट चुनकर Upload दबाएँ।', 'Now select a playlist and press Upload.'], ['Playlist select karke Upload dabao.', 'प्लेलिस्ट चुनकर Upload दबाएँ।', 'Select a playlist and press Upload.'],
    ['Pehle Upload page par repo aur token daalo.', 'पहले Upload पेज पर repo और टोकन डालें।', 'First enter the repo and token on the Upload page.'], ['Save ho raha hai...', 'सेव हो रहा है...', 'Saving...'], ['✔ Save ho gaya.', '✔ सेव हो गया।', '✔ Saved.'], ['✔ Gaana delete ho gaya.', '✔ गाना डिलीट हो गया।', '✔ Song deleted.'], ['Gaana list me nahi mila, page refresh karo', 'गाना लिस्ट में नहीं मिला, पेज रिफ़्रेश करें', 'Song not found in the list, refresh the page'],
    ['Pehle song load karo', 'पहले गाना लोड करें', 'Load a song first'], ['MP3 ban raha hai...', 'MP3 बन रही है...', 'Making MP3...'], ['Mix download ho gaya ✔', 'मिक्स डाउनलोड हो गया ✔', 'Mix downloaded ✔'], ['Recording chalu hai...', 'रिकॉर्डिंग चालू है...', 'Recording...'], ['Load ho raha hai...', 'लोड हो रहा है...', 'Loading...'], ['Ye file open nahi hui.', 'यह फ़ाइल नहीं खुली।', 'This file could not be opened.'], ['MP3 library load nahi hui, WAV use karo', 'MP3 लाइब्रेरी लोड नहीं हुई, WAV इस्तेमाल करें', 'MP3 library did not load, use WAV'], ['Pehle waveform par drag karke select karo', 'पहले वेवफ़ॉर्म पर खींचकर हिस्सा चुनें', 'First drag on the waveform to select'], ['Processing...', 'काम हो रहा है...'],
    ['Caption likho, aur "kab tak" wala time bada rakho.', 'कैप्शन लिखें, और "कब तक" वाला समय बड़ा रखें।', 'Write a caption and make the "To" time later.'], ['Caption jud gaya. Preview dabakar dekho.', 'कैप्शन जुड़ गया। Preview दबाकर देखें।', 'Caption added. Press Preview to see it.'], ['Pehle video ya photo chuno.', 'पहले वीडियो या फ़ोटो चुनें।', 'Choose a video or photo first.'], ['Photo ke saath MP3 bhi chuno.', 'फ़ोटो के साथ MP3 भी चुनें।', 'Choose an MP3 to go with the photo.'], ['End time, start time se bada hona chahiye.', 'अंत का समय शुरू के समय से बड़ा होना चाहिए।', 'End time must be after start time.'], ['Is browser me video export nahi hota. Chrome use karo.', 'इस ब्राउज़र में वीडियो एक्सपोर्ट नहीं होता। Chrome इस्तेमाल करें।', 'Video export does not work in this browser. Use Chrome.'], ['Export roka gaya.', 'एक्सपोर्ट रोक दिया गया।', 'Export stopped.'], ['Video chal nahi payi.', 'वीडियो नहीं चल पाई।', 'The video could not play.'], ['Photo load ho gayi. Ab MP3 chuno.', 'फ़ोटो लोड हो गई। अब MP3 चुनें।', 'Photo loaded. Now choose an MP3.'], ['Ye video is browser me nahi khulti.', 'यह वीडियो इस ब्राउज़र में नहीं खुलती।', 'This video does not open in this browser.'],
    ['Caption hatao', 'कैप्शन हटाएँ', 'Remove caption']
  ];
  const map = new Map(T.map(([key, hi, en]) => [key, { hi, en: en || key }]));
  // jin messages me number ya naam badalta hai
  const P = [
    [/^Jab har line shuru ho, "Agli line" dabao\. (.+)$/, (m, l) => l === 'hi' ? `जब हर लाइन शुरू हो, "अगली लाइन" दबाएँ। ${m[1]}` : `Press "Next line" when each line starts. ${m[1]}`],
    [/^(.+) line set$/, (m, l) => l === 'hi' ? `${m[1]} लाइन सेट` : `${m[1]} lines set`],
    [/^(.+) \((\d+)\)$/, (m, l) => map.has(m[1]) && `${map.get(m[1])[l]} (${m[2]})`],
    [/^✖ (.+)$/, (m, l) => '✖ ' + tr(m[1], l)],
    [/^Upload ho raha hai (.+)\.\.\.$/, (m, l) => l === 'hi' ? `अपलोड हो रहा है ${m[1]}...` : `Uploading ${m[1]}...`],
    [/^MP3 ban raha hai (\S+): (.+) \(thoda ruko\)$/, (m, l) => l === 'hi' ? `MP3 बन रही है ${m[1]}: ${m[2]} (थोड़ा रुकें)` : `Making MP3 ${m[1]}: ${m[2]} (please wait)`],
    [/^✔ (\d+) MP3 ban gayi\.(?: Ye file nahi bani: (.+))?$/, (m, l) => (l === 'hi' ? `✔ ${m[1]} MP3 बन गईं।` : `✔ ${m[1]} MP3 ready.`) + (m[2] ? (l === 'hi' ? ` ये फ़ाइल नहीं बनी: ${m[2]}` : ` Failed: ${m[2]}`) : '')],
    [/^Export ho raha hai\.\.\. (\d+)% \(page band mat karo\)$/, (m, l) => l === 'hi' ? `एक्सपोर्ट हो रहा है... ${m[1]}% (पेज बंद न करें)` : `Exporting... ${m[1]}% (keep this page open)`],
    [/^✔ Video download ho gayi \((.+)\)\.$/, (m, l) => l === 'hi' ? `✔ वीडियो डाउनलोड हो गई (${m[1]})।` : `✔ Video downloaded (${m[1]}).`],
    [/^Video load ho gayi: ?(.*)$/, (m, l) => (l === 'hi' ? 'वीडियो लोड हो गई: ' : 'Video loaded: ') + m[1]],
    [/^Length (\S+) · kuch select nahi \(poora song\)$/, (m, l) => l === 'hi' ? `लंबाई ${m[1]} · कुछ चुना नहीं (पूरा गाना)` : `Length ${m[1]} · nothing selected (whole song)`],
    [/^"(.+)" hamesha ke liye delete karein\?$/, (m, l) => l === 'hi' ? `"${m[1]}" हमेशा के लिए डिलीट करें?` : `Delete "${m[1]}" permanently?`]
  ];
  let lang = 'hing';
  try { lang = localStorage.getItem('lang') || lang; } catch {}
  function tr(text, l = lang) {
    if (l === 'hing') return text;
    const key = text.trim(); if (!key) return text;
    let out = map.get(key)?.[l];
    if (!out) for (const [re, fn] of P) { const m = key.match(re); if (m && (out = fn(m, l))) break; }
    return out ? text.replace(key, () => out) : text;
  }
  const seen = new WeakMap(); // node/attribute -> { orig, shown }
  function apply(node, name, value, write) {
    let store = seen.get(node); if (!store) seen.set(node, store = {});
    const rec = store[name] && store[name].shown === value ? store[name] : { orig: value };
    rec.shown = tr(rec.orig); store[name] = rec;
    if (rec.shown !== value) write(rec.shown);
  }
  function walk(node) {
    if (node.nodeType === 3) return apply(node, 'text', node.nodeValue, v => node.nodeValue = v);
    if (node.nodeType !== 1 || /^(SCRIPT|STYLE|svg)$/.test(node.nodeName) || node.classList.contains('langpick')) return;
    // option ki value na badle, sirf dikhne wala naam badle
    if (node.nodeName === 'OPTION' && !node.hasAttribute('value')) node.setAttribute('value', node.textContent);
    for (const a of ['placeholder', 'aria-label']) if (node.hasAttribute(a)) apply(node, a, node.getAttribute(a), v => node.setAttribute(a, v));
    node.childNodes.forEach(walk);
  }
  const ask = window.confirm.bind(window), tell = window.alert.bind(window);
  window.confirm = m => ask(tr(String(m)));
  window.alert = m => tell(tr(String(m)));

  const picks = document.querySelectorAll('.langpick');
  function setLang(value) {
    lang = value;
    try { localStorage.setItem('lang', value); } catch {}
    document.documentElement.lang = { hi: 'hi', en: 'en' }[value] || 'hi-Latn';
    picks.forEach(p => p.value = value);
    walk(document.body);
  }
  picks.forEach(p => p.onchange = () => setLang(p.value));
  setLang(['hing', 'hi', 'en'].includes(lang) ? lang : 'hing');
  new MutationObserver(list => list.forEach(m => {
    if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk);
  })).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
