/* PASSWORD SLOT: gentle local gate only; replace before sharing if desired. */
const SECRET_PASSWORD = '040605';
const $ = (selector) => document.querySelector(selector);
const chapterNames = ['Bab 1', 'Bab 2', 'Bab 3', 'Bab 4', 'Bab 5', 'Penutup'];
const chatMoments = {};
// Playlist lokal: tambahkan file ke assets/ lalu masukkan path dan judulnya di sini.
const playlist = [{title:'Our Small World',artist:'Jigoo Radio',src:'assets/jigoo-radio-our-small-world.mp3'},{title:'Angin Kencang',artist:'Noah Saleh',src:'assets/angin.mp3'},{title:'Blue',artist:'Yung Kai',src:'assets/blue.mp3'}];
const reactions = {
  'Bab 1':[['iPad selalu on','Tabletnya beneran nggak pernah dikasih hari libur ya, Dil?'],['Sleep mode RIC','Suara dengkuran kecilnya sempet jadi tambahan sound effect RIC tuh.'],['Stiker Nailong','Pintu masuknya langsung ramai dari pesan pertama.']],
  'Bab 2':[['Prioritasin GMO dulu','Disuruh atasan ngikut akuu, Dil—bukan milih-milih.'],['QGIS nge-freeze','Untung memory dump-nya aman setelah di-restart.'],['Koka Ramen & Oemah Kopi','Malam pertama yang awalnya dikira bakal canggung, ternyata santai.']],
  'Bab 3':[['Dress code sandal','Baru kali ini berangkat nyari pempek dress code-nya sandal jepit.'],['Makan sambil meeting','Sarapan aja ada agendanya, namamu emang penuh banget.'],['Ketahuan lagi','Dashboard monitoring kantor udah nyatet aktivitas yang belum terklasifikasi.'],['Wishlist Danau Toba','Masih masuk daftar jalan-jalan yang pengin banget dilihat langsung.']],
  'Bab 4':[['Forum vs Nobar','Jadwalnya sempat geser kanan kiri, tapi akhirnya tetap ketemu.'],['Hujan pas pulang','Aman, Dil—yang penting kamu tidur nyenyak.'],['Surat mau ditarik lagi','Baru baca ulang langsung malu sendiri, tapi udah telanjur.']],
  'Bab 5':[['Tim kepiting & udang','Santai aja, sambil buka cangkang pelan-pelan biar makannya gampang.'],['Nggak kuat panas & pedes','Udah siapin es batu cadangan belum kalau makan di luar?'],['Kena ledek orang kantor','Orang-orang PMO emang paling cepet nangkep hal-hal receh.']],
  'Penutup':[['Tombol Undo nggak ada','Udah telanjur dikasih, Dil WKWKWK.']]
};
const boosts=['Skripsi dan Mineplan boleh dikerjakan pelan-pelan. Kamu nggak harus menaklukkan semuanya dalam satu malam.','Dila, tidur bukan tanda menyerah. Otakmu juga perlu di-restart sebelum lanjut revisi.','Satu halaman, satu peta, satu revisi kecil hari ini sudah termasuk kemajuan. Jangan bandingkan langkahmu dengan orang lain.','Kalau hari ini terlalu penuh, istirahat dulu. Nilai dirimu nggak berkurang hanya karena tugas belum selesai.'];
const chapterIllustrations={'Bab 1':['RIC / SOFTWARE','anak magang, iPad, dan urusan software yang ternyata jadi awal cerita','sleep mode di RIC: dengkuran kecil, sistem tetap jalan','assets/chapter-1.png'],'Bab 2':['RAMEN / CHAT','semangkuk ramen hangat dan obrolan yang makin nyambung','notifikasi kecil, troubleshooting besar, chat-nya malah makin panjang','assets/chapter-2.png'],'Bab 3':['PEMPEK / PERJALANAN','sarapan santai, sandal jepit, dan layar perjalanan ke danau','sore di Tepian Teratai: momen yang awalnya nggak direncanakan','assets/chapter-3.png'],'Bab 4':['HUJAN / SURAT','rintik malam, kertas, dan pulpen yang terlalu banyak berpikir','amplop sudah diberikan—tombol undo ternyata tidak ada','assets/chapter-4.png'],'Bab 5':['MALAM TERAKHIR / SEAFOOD','udang, kepiting, dan malam terakhir sebelum pulang','kenangan Berau disimpan pelan-pelan sebelum perjalanan ke Bandung','assets/chapter-5.png'],'Penutup':['BERAU → BANDUNG','dua orang, banyak cerita kecil, dan perjalanan yang terus bergerak','yang tertinggal bukan cuma foto, tapi hangatnya hari-hari biasa','assets/couple-farewell-gouache.png']};
const READER_BASE_SIZE = 1.16;
let active = 0;
let fontStep = 0;
let trackIndex = 0;
let questStep = 0;
const questOrder = ['laugh','coffee','ipad'];

function escapeHTML(value) { return value.replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
function textToParagraphs(text, chapterName = '') {
  const pageChrome = /^(KITA YANG NGGA PERNAH BENAR-BENAR PUNYA JUDUL|—\s*\d+\s*—|BERAU\s*[?↔→-]\s*BANDUNG)$/i;
  const pause = /^(Sejenak, Sebelum Melanjutkan|Sebelum Halaman Berikutnya)$/i;
  const chapterHeading = /^(BAB\s*[1-5]|PENUTUP)$/i;
  const letterHeading = /^(SURAT UNTUK DILAAA|HALAMAN TERAKHIR)$/i;
  const letterSection = /^Ada Hal Yang Ingin Kupastikan Kamu Tau$/i;
  const subheading = /^(Kemeja HMT di Tengah Debu BMO 1|Suara yang Membuat Ruang Meeting, Lobby, dan RIC|PMO Lebih Hidup|Hallow, Mas Ekiii|Koka Ramen dan Oemah Kopi|Koka Ramen & nobar Timnas|Pempek Bandara|Tepian Teratai|Surat sebelum pulang|Dila kembali ke Bandung|Chat pertama|Dila kembali ke Bandung)$/i;
  const blocks = text.split(/\n{2,}/).map((block) => block.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim()).filter((block) => block && !pageChrome.test(block));
  if (chapterName === 'Bab 4') {
    const titlePart = blocks.findIndex((block) => /^(?:Rencana Yang Bergeser, Hujan Yang|Rencana Yang Bergeser, Hujan Yang Datang, Dan Surat Yang Hampir)$/i.test(block));
    if (titlePart >= 0 && /^Kutarik Kembali$/i.test(blocks[titlePart + 1] || '')) {
      blocks[titlePart] = 'Rencana Yang Bergeser, Hujan Yang Kutarik Kembali';
      blocks.splice(titlePart + 1, 1);
    }
  }
  const titleStarts = new Set();
  const titleContinuations = new Set();
  blocks.forEach((block, index) => {
    if (!chapterHeading.test(block)) return;
    let cursor = index + 1;
    if (!blocks[cursor] || blocks[cursor].length >= 110) return;
    titleStarts.add(cursor); cursor += 1;
    while (blocks[cursor] && blocks[cursor].length < 70 && !/[.!?,:]/.test(blocks[cursor])) { titleContinuations.add(cursor); cursor += 1; }
  });
  const bodyHTML = blocks.map((block, index) => {
    const safe = escapeHTML(block);
    if (block === 'Satu strip foto bersama seseorang yang terasa sangat singkat wkwkwk.' || block === 'HALAMAN TERAKHIR') return '';
    if (pause.test(block)) return `<blockquote class="pause">${safe}</blockquote>`;
    if (block.toUpperCase() === 'PENUTUP') return `<h3 class="chapter-heading">${safe}</h3><p class="chapter-title">Satu Malam Sebelum Bandung</p>`;
    if (chapterHeading.test(block)) return `<h3 class="chapter-heading">${safe}</h3>`;
    if (letterHeading.test(block)) return `<h3 class="letter-heading">${safe}</h3>`;
    if (letterSection.test(block)) return `<h4 class="letter-section-heading">${safe}</h4>`;
    if (titleContinuations.has(index)) return '';
    if (titleStarts.has(index)) {
      const parts = [block]; let cursor = index + 1;
      while (blocks[cursor] && blocks[cursor].length < 70 && !/[.!?,:]/.test(blocks[cursor])) { parts.push(blocks[cursor]); cursor += 1; }
      return `<p class="chapter-title">${escapeHTML(parts.join(' '))}</p>`;
    }
    if (subheading.test(block)) {
      const following = blocks[index + 1];
      const continuation = following && following.length < 60 && !/[.!?,:]/.test(following) ? ` ${following}` : '';
      return `<h4 class="subchapter-heading">${safe}${escapeHTML(continuation)}</h4>`;
    }
    if (subheading.test(blocks[index - 1]) && blocks[index - 1].length < 60 && block.length < 60 && !/[.!?,:]/.test(block)) return '';
    if (chapterHeading.test(blocks[index - 1]) && block.length < 110) {
      const following = blocks[index + 1];
      const continuation = following && following.length < 56 ? ` ${following}` : '';
      return `<p class="chapter-title">${safe}${escapeHTML(continuation)}</p>`;
    }
    if (index && chapterHeading.test(blocks[index - 2]) && blocks[index - 1].length < 56) return '';
    return `<p>${safe}</p>`;
  }).join('');
  const config = chapterIllustrations[chapterName];
  if (!config) return bodyHTML;
  if (chapterName === 'Penutup') return bodyHTML;
  const micro = `<figure class="chapter-micro-illustration scrapbook-figure"><img class="chapter-image" src="${config[3]}" alt="Ilustrasi ${config[0].toLowerCase()}"><figcaption>${config[1]}</figcaption></figure>`;
  return bodyHTML.replace(/<p>([\s\S]*?)<\/p>/, (match) => `${match}${micro}`);
}
function renderChapter(scroll = false) {
  const name = chapterNames[active];
  let source = window.NOVEL_CHAPTERS?.[name] || 'Naskah belum berhasil dimuat.';
  if (name === 'Penutup') source = source.split(/\n\s*SURAT UNTUK DILAAA/i)[0];
  $('#chapterName').textContent = name.toUpperCase();
  $('#readTime').textContent = `≈ ${Math.max(2, Math.round(source.trim().split(/\s+/).length / 220))} min baca`;
  const chat = chatMoments[name];
  const illustration = chapterIllustrations[name];
  const closingHTML = name === 'Penutup' ? `<figure class="chapter-closing-illustration scrapbook-figure"><img class="chapter-image" src="assets/penutup-final.jpg" alt="Ilustrasi Eki dan Dila membawa album kenangan"><figcaption><b>BERAU → BANDUNG</b><small>satu gambar, dua perjalanan, dan banyak cerita kecil yang tetap hangat untuk diingat.</small></figcaption></figure>` : (illustration ? `<figure class="chapter-closing-illustration scrapbook-figure"><img class="chapter-image" src="${illustration[3]}" alt="Ilustrasi penutup ${illustration[0].toLowerCase()}"><figcaption><b>${illustration[0]}</b><small>${illustration[2]}</small></figcaption></figure>` : '');
  $('#chapterText').innerHTML = `${textToParagraphs(source, name)}${closingHTML}${chat ? `<aside class="chat-scene"><b>WhatsApp</b><div class="bubble"><strong>${chat[0]}</strong><br>${chat[1]}<small>${chat[2]} ✓✓</small></div></aside>` : ''}`;
  document.querySelectorAll('#tabs button').forEach((button, index) => button.classList.toggle('active', index === active));
  // Supports both the newer data-action controls and the original id controls.
  const previous = $('[data-action="previous"]') || $('#prev');
  const next = $('[data-action="next"]') || $('#next');
  if (previous) previous.disabled = active === 0;
  if (next) next.disabled = active === chapterNames.length - 1;
  if (scroll) $('#reader').scrollIntoView({behavior:'smooth', block:'start'});
}
function openStory() {
  const lock = $('#lock');
  enterTimeline('cozy');
  lock.style.pointerEvents = 'none';
  lock.animate([{opacity:1},{opacity:0}], {duration:350, fill:'forwards'}).onfinish = () => lock.remove();
}
function enterStory(mood = 'cozy') {
  enterTimeline(mood);
}
let selectedMood = 'cozy';
let timelineSolved = false;
function shuffleTimelineCards() {
  const cards = [...document.querySelectorAll('#timelineCards [data-card]')];
  for (let i = cards.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); cards[i].parentNode.insertBefore(cards[j], cards[i]); [cards[i], cards[j]] = [cards[j], cards[i]]; }
  const labels = [...Array(cards.length)].map((_, index) => String(index + 1).padStart(2, '0')).sort(() => Math.random() - .5);
  cards.forEach((card, index) => { card.querySelector('span').textContent = labels[index]; });
}
function enterTimeline(mood = 'cozy') { selectedMood = mood; timelineSolved = false; $('#moodGate').hidden = true; $('#timelineGate').hidden = false; $('#checkTimeline').hidden = false; $('#openNovel').hidden = true; resetTimeline(); shuffleTimelineCards(); }
function openNovel(force = false) { if (!timelineSolved && !force) return; $('#timelineGate').hidden = true; $('#story').hidden = false; $('#musicWidget').hidden = false; $('#pmoFab').hidden = false; loadTrack(0); }
function resetTimeline() { document.querySelectorAll('.timeline-slot').forEach((slot, index) => { slot.innerHTML = `<span>0${index + 1}</span><b>Taruh kartu di sini</b>`; slot.classList.remove('filled','correct'); delete slot.dataset.card; }); document.querySelectorAll('[data-card]').forEach((card) => { card.hidden = false; card.classList.remove('selected'); }); $('#timelineCount').textContent = '0/7'; }
function placeTimelineCard(card, slot) { if (!card || !slot || slot.dataset.card) return; slot.dataset.card = card.dataset.card; slot.innerHTML = `<span>${String(Number(slot.dataset.slot) + 1).padStart(2,'0')}</span><b>${card.querySelector('b').textContent}</b>`; slot.classList.add('filled'); card.hidden = true; card.classList.remove('selected'); $('#timelineCount').textContent = `${document.querySelectorAll('.timeline-slot[data-card]').length}/7`; }
document.querySelectorAll('[data-card]').forEach((card) => { card.addEventListener('dragstart', () => { card.classList.add('selected'); card.dataset.dragging = 'true'; }); card.addEventListener('dragend', () => { card.classList.remove('selected'); delete card.dataset.dragging; }); card.addEventListener('click', () => { document.querySelectorAll('[data-card]').forEach((item) => item.classList.remove('selected')); card.classList.add('selected'); }); });
document.querySelectorAll('.timeline-slot').forEach((slot) => { slot.addEventListener('dragover', (event) => event.preventDefault()); slot.addEventListener('drop', (event) => { event.preventDefault(); placeTimelineCard(document.querySelector('[data-card][data-dragging="true"]'), slot); }); slot.addEventListener('click', () => { placeTimelineCard(document.querySelector('[data-card].selected'), slot); }); });
$('#checkTimeline').onclick = () => { const expected = ['software','chat','ramen','pempek','teratai','surat','bandung']; const actual = [...document.querySelectorAll('.timeline-slot')].map((slot) => slot.dataset.card); const complete = actual.every(Boolean); if (!complete) { $('#timelineResult').textContent = 'Isi semua slot dulu, pelan-pelan.'; return; } if (actual.every((value, index) => value === expected[index])) { timelineSolved = true; document.querySelectorAll('.timeline-slot').forEach((slot) => slot.classList.add('correct')); $('#timelineResult').textContent = 'Timeline terbuka. Beberapa cerita besar memang dimulai dari hal kecil.'; $('#openNovel').hidden = false; $('#checkTimeline').hidden = true; } else { $('#timelineResult').textContent = 'Belum pas. Coba ingat lagi dari awal—semuanya bermula dari urusan apa?'; resetTimeline(); } };
$('#skipTimeline').onclick = () => openNovel(true);
$('#openNovel').onclick = openNovel;
function loadTrack(index) {
  trackIndex = (index + playlist.length) % playlist.length;
  const track = playlist[trackIndex];
  $('#audio').src = track.src;
  $('#trackTitle').textContent = track.title;
  $('#trackMeta').textContent = `${trackIndex + 1}/${playlist.length} · ${track.artist}`;
  $('#audio').play().then(() => { $('#playPause').textContent = 'Ⅱ'; $('.bars').classList.add('playing'); }).catch(() => { $('#playPause').textContent = '▶'; });
}
function toggleEnvelope() {
  const letter = $('#letter');
  letter.hidden = !letter.hidden;
  $('#envelope').setAttribute('aria-expanded', String(!letter.hidden));
  if (!letter.hidden) {
    const source = window.NOVEL_CHAPTERS?.Penutup || '';
    const start = source.search(/SURAT UNTUK DILAAA/i);
    $('#letterContent').innerHTML = textToParagraphs(start >= 0 ? source.slice(start) : 'Kamu boleh capek. Kamu tidak pernah merepotkan di PMO. Terima kasih sudah datang dan membuat hari-hari biasa terasa lebih hangat.');
    letter.scrollIntoView({behavior:'smooth', block:'center'});
  }
}
function toggleAudio() {
  const audio = $('#audio');
  if (audio.paused) { audio.play().then(() => { $('#playPause').textContent = 'Ⅱ'; $('.bars').classList.add('playing'); }); }
  else { audio.pause(); $('#playPause').textContent = '▶'; $('.bars').classList.remove('playing'); }
}

chapterNames.forEach((name, index) => { const button = document.createElement('button'); button.type = 'button'; button.dataset.chapter = index; button.textContent = name; $('#tabs').append(button); });
renderChapter(false);
$('#accessForm').addEventListener('submit', (event) => { event.preventDefault(); if ($('#password').value.trim() === SECRET_PASSWORD) openStory(); else { const errors=['Hayo, ngasal ya? Bukan Dila nih kayaknya AHAHAHAHA.','Access denied: terdeteksi user yang nggak bawa iPad ke mana-mana.','Salah sandi, IT PMO belum ngasih akses ke orang random.']; $('.access-card').classList.remove('shake'); requestAnimationFrame(() => $('.access-card').classList.add('shake')); $('#accessError').textContent = errors[Math.floor(Math.random()*errors.length)]; } });

/* One capture-phase handler keeps every control usable even if another script stops bubbling. */
document.addEventListener('click', (event) => {
  // Direct handlers below are the single source of truth for file:// previews.
  return;
  const target = event.target.closest('button, [role="button"]');
  if (!target) return;
  event.__novelHandled = true;
  if (target.dataset.chapter !== undefined) { active = Number(target.dataset.chapter); renderChapter(true); return; }
  const action = target.dataset.action;
  if (!action) {
    if (target.id === 'hint') $('#hintText').hidden = !$('#hintText').hidden;
    if (target.id === 'reveal') { const input = $('#password'); input.type = input.type === 'password' ? 'text' : 'password'; target.textContent = input.type === 'password' ? 'lihat' : 'sembunyi'; }
    if (target.id === 'playPause') toggleAudio();
    if (target.id === 'pmoFab') $('#pmo').showModal();
    if (target.dataset.close) $('#'+target.dataset.close).close();
    return;
  }
  event.preventDefault();
  if (action === 'previous' && active > 0) { active--; renderChapter(true); }
  if (action === 'next' && active < chapterNames.length - 1) { active++; renderChapter(true); }
  if (action === 'mode') { document.body.classList.toggle('dark'); $('#mode span').textContent = document.body.classList.contains('dark') ? 'Mode kertas' : 'Mode malam'; }
  if (action === 'font-down') { fontStep = Math.max(-3, fontStep - 1); document.documentElement.style.setProperty('--reader', `${READER_BASE_SIZE + fontStep * .16}rem`); }
  if (action === 'font-up') { fontStep = Math.min(5, fontStep + 1); document.documentElement.style.setProperty('--reader', `${READER_BASE_SIZE + fontStep * .16}rem`); }
  if (action === 'envelope') toggleEnvelope();
  if (action === 'undo') $('#toast').showModal();
  if (action === 'flip-photo') $('#photoCard').classList.toggle('flipped');
  if (action === 'encourage') { $('#encouragement').textContent = `✦ “${boosts[Math.floor(Math.random() * boosts.length)]}”`; }
  if (action === 'memory-left' || action === 'memory-right') $('#memoryRail').scrollBy({left: (action === 'memory-left' ? -1 : 1) * $('#memoryRail').clientWidth * .82, behavior:'smooth'});
}, true);

/* Direct bindings are deliberate: they keep the controls working in file:// previews too. */
document.querySelectorAll('#tabs button').forEach((button, index) => {
  button.onclick = () => { active = index; renderChapter(true); };
});
const previousButton = $('[data-action="previous"]') || $('#prev');
const nextButton = $('[data-action="next"]') || $('#next');
if (previousButton) previousButton.onclick = () => { if (active > 0) { active--; renderChapter(true); } };
if (nextButton) nextButton.onclick = () => { if (active < chapterNames.length - 1) { active++; renderChapter(true); } };
const modeButton = $('[data-action="mode"]');
if (modeButton) modeButton.onclick = () => { document.body.classList.toggle('dark'); $('#mode span').textContent = document.body.classList.contains('dark') ? 'Mode kertas' : 'Mode malam'; };
const smallerButton = $('[data-action="font-down"]');
const largerButton = $('[data-action="font-up"]');
if (smallerButton) smallerButton.onclick = () => { fontStep = Math.max(-3, fontStep - 1); document.documentElement.style.setProperty('--reader', `${READER_BASE_SIZE + fontStep * .16}rem`); };
if (largerButton) largerButton.onclick = () => { fontStep = Math.min(5, fontStep + 1); document.documentElement.style.setProperty('--reader', `${READER_BASE_SIZE + fontStep * .16}rem`); };
const envelopeButton = $('[data-action="envelope"]');
if (envelopeButton) envelopeButton.onclick = toggleEnvelope;
const photoButton = $('[data-action="flip-photo"]') || $('#photoCard');
if (photoButton) photoButton.onclick = () => $('#photoCard').classList.toggle('flipped');
const encourageButton = $('[data-action="encourage"]');
if (encourageButton) encourageButton.onclick = () => { $('#encouragement').textContent = `✦ “${boosts[Math.floor(Math.random() * boosts.length)]}”`; confetti(); };
const gachaMessages = [
  'Dil, nggak usah menangin satu semester dalam semalam. Satu revisi kecil dulu, habis itu tidur ya.',
  'Kalau Mineplan mulai bikin kepala ngebul, tinggalin sebentar. Besok lanjut lagi dengan otak yang sudah di-charge.',
  'Kamu bukan mesin deadline. Makan, minum, tidur—baru lanjut. Tugasnya nggak akan kabur ke mana-mana kok.',
  'Kalau hari ini cuma sanggup buka file dan beresin satu paragraf, itu tetap kemajuan. Jangan remehkan langkah kecil.',
  'Jangan terlalu galak sama diri sendiri, Dil. Bahkan laptop juga butuh restart kalau sudah panas.'
];
let gachaCoinInserted = false;
let gachaSpinning = false;
const gachaGame = $('#gachaGame');
const gachaCoin = $('#gachaCoin');
const gachaSpin = $('#gachaSpin');
const gachaResult = $('#gachaResult');
if (gachaCoin && gachaSpin && gachaGame) {
  gachaCoin.onclick = () => {
    if (gachaCoinInserted || gachaSpinning) return;
    gachaCoinInserted = true;
    gachaCoin.disabled = true;
    gachaSpin.disabled = false;
    $('#gachaCount').textContent = '1 / 1 KOIN';
    $('#gachaStatus').textContent = 'KOIN MASUK';
    $('#gachaHint').textContent = 'Koinnya jatuh ke slot. Sekarang klik Putar mesin.';
    gachaGame.classList.add('coin-inserted');
  };
  gachaSpin.onclick = () => {
    if (!gachaCoinInserted || gachaSpinning) return;
    gachaSpinning = true;
    gachaGame.classList.add('spinning');
    gachaSpin.disabled = true;
    $('#gachaStatus').textContent = 'MESIN BERPUTAR...';
    $('#gachaHint').textContent = 'Bentar, pesannya lagi dicari...';
    window.setTimeout(() => {
      const message = gachaMessages[Math.floor(Math.random() * gachaMessages.length)];
      gachaGame.classList.remove('spinning');
      gachaResult.hidden = false;
      gachaResult.innerHTML = `<strong>PESAN KELUAR ✦</strong><p>${message}</p>`;
      gachaCoinInserted = false;
      gachaSpinning = false;
      gachaGame.classList.remove('coin-inserted');
      gachaCoin.disabled = false;
      gachaCoin.textContent = '🪙 Masukkan koin lagi';
      $('#gachaCount').textContent = '0 / 1 KOIN';
      $('#gachaStatus').textContent = 'PESAN DITEMUKAN';
      $('#gachaHint').textContent = 'Kalau butuh satu pesan lagi, masukkan koin berikutnya.';
      confetti();
    }, 1700);
  };
}
document.addEventListener('click', (event) => {
  const reaction = event.target.closest('[data-reaction]');
  if (reaction) { $('#encouragement').textContent = `✦ “${reaction.dataset.reaction}”`; }
  const quest = event.target.closest('[data-quest]');
  if (!quest) return;
  const result = $('#questResult');
  if (!quest.classList.contains('picked')) {
    quest.classList.add('picked'); questStep += 1; $('#questCount').textContent = `${questStep}/3`;
    $('#questHint').textContent = questStep === 3 ? 'catatan terbuka' : 'satu memori tersimpan';
    result.textContent = questStep === 3 ? 'Catatan kecil ditemukan: Dila memang membawa tawa, kopi pagi, dan iPad ke mana-mana.' : 'Memori kecil tersimpan. Urutannya bebas—pilih yang lain.';
    if (questStep === 3) result.classList.add('unlocked');
  }
});
['memory-left', 'memory-right'].forEach((action) => {
  const button = $(`[data-action="${action}"]`);
  if (button) button.onclick = () => $('#memoryRail').scrollBy({left: (action === 'memory-left' ? -1 : 1) * $('#memoryRail').clientWidth * .82, behavior:'smooth'});
});
const hintButton = $('#hint');
if (hintButton) hintButton.onclick = () => { $('#hintText').hidden = !$('#hintText').hidden; };
const revealButton = $('#reveal');
if (revealButton) revealButton.onclick = () => { const input = $('#password'); input.type = input.type === 'password' ? 'text' : 'password'; revealButton.textContent = input.type === 'password' ? 'lihat' : 'sembunyi'; };
const playButton = $('#playPause');
if (playButton) playButton.onclick = toggleAudio;
if ($('#prevTrack')) $('#prevTrack').onclick = () => loadTrack(trackIndex - 1);
if ($('#nextTrack')) $('#nextTrack').onclick = () => loadTrack(trackIndex + 1);
const supportButton = $('#pmoFab');
if (supportButton) supportButton.onclick = () => $('#pmo').showModal();
const undoButton = $('[data-action="undo"]');
if (undoButton) undoButton.onclick = () => $('#toast').showModal();
document.querySelectorAll('[data-close]').forEach((button) => { button.onclick = () => $('#'+button.dataset.close).close(); });
$('#photoCard').addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); $('#photoCard').click(); } });
$('#volume').addEventListener('input', (event) => { $('#audio').volume = event.target.value; });
$('#toast').addEventListener('click', () => $('#toast').close());
function confetti() {
  const colors = ['#b84e67','#9bb59a','#d7a447','#f5e5c8'];
  for (let i = 0; i < 18; i += 1) { const piece = document.createElement('i'); piece.className = 'confetti-piece'; piece.style.left = `${45 + Math.random()*10}%`; piece.style.background = colors[i % colors.length]; piece.style.setProperty('--drift', `${(Math.random()-.5)*180}px`); document.body.append(piece); setTimeout(() => piece.remove(), 1100); }
}
addEventListener('scroll', () => { const max = Math.max(1, document.documentElement.scrollHeight - innerHeight); const progress = Math.min(100, scrollY / max * 100); $('#progress').style.width = `${progress}%`; $('#plane').style.left = `calc(${progress}% - 7px)`; }, {passive:true});
window.__mainControlsReady = true;
