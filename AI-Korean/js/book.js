// BookPod, Korean Starts Here, vol. 1 (152 pages). Page numbers are printed numbers.
const letterSounds = new Map([
  ...Array.from('ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉ', (c,i) =>
    [c, '기역 니은 디귿 리을 미음 비읍 시옷 이응 지읒 치읓 키읔 티읕 피읖 히읗 쌍기역 쌍디귿 쌍비읍 쌍시옷 쌍지읒'.split(' ')[i]]),
  ...Array.from('ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', (c,i) =>
    [c, String.fromCharCode(0xc544 + i * 28)])
]);
function koreanReading(item) {
  return letterSounds.get(item.ko) || item.speak || item.ko;
}
function localText(he, en) { return isHebrewMode() ? he : en; }
function voiceError() {
  return localText('לא ניתן להשמיע. בדקו שקול בשפה המבוקשת מותקן במכשיר.',
    'Cannot play audio. Check that a voice for this language is installed.');
}
let bookRequest;
function loadBook() {
  if (!bookRequest) bookRequest = loadJson('data/book1.json').catch(err => {
    bookRequest = null;
    throw err;
  });
  return bookRequest;
}

// Invalidate callbacks before cancelling speech. Some engines send an end event on cancel.
let playbackId = 0;
let advanceTimer;
function stopListening() {
  playbackId++;
  clearTimeout(advanceTimer);
  window.speechSynthesis?.cancel();
}
window.addEventListener('pagehide', stopListening);

async function openBook(pageNumber, lineNumber = 0) {
  stopListening();
  removeRandomButton();
  const dir = localText('rtl','ltr');
  app.innerHTML = `<section class="reader" dir="${dir}">
    <div class="reader-top">
      <button class="nav-btn" onclick="renderMain()">${t('home')}</button>
      <strong>${localText('קוריאנית מתחילה כאן · ספר 1', 'Korean Starts Here · Book 1')}</strong>
    </div>
    <p role="status">${localText('טוען…','Loading…')}</p>
  </section>`;
  app.scrollTop = 0;
  const root = app.querySelector('.reader');
  const status = root.querySelector('p');
  let pages;
  try {
    pages = await loadBook();
  } catch (_) {
    status.textContent = localText('לא ניתן לטעון את הספר.', 'Could not load the book.');
    const retry = document.createElement('button');
    retry.textContent = localText('נסו שוב','Retry');
    retry.onclick = () => openBook(pageNumber, lineNumber);
    root.append(retry);
    return;
  }
  if (!root.isConnected) return;
  status.remove();
  const groups = [
    [8, 'אותיות והברות', 'Hangul'],
    [37, 'הגייה', 'Pronunciation'],
    [59, 'אוצר מילים', 'Vocabulary'],
    [87, 'משפטים ודקדוק', 'Sentences'],
    [125, 'שיחות', 'Conversations'],
    [131, 'ביטויים מדרמות', 'Drama'],
    [135, 'קריאה וחזרה', 'Reading']
  ];
  root.insertAdjacentHTML('beforeend', `
    <div class="reader-panel">
      <div class="reader-select">
        <select id="chapter" aria-label="${localText('נושא','Topic')}"></select>
        <select id="book-page" aria-label="${localText('עמוד','Page')}"></select>
      </div>
      <div class="reader-controls">
        <button id="prev-page" aria-label="${localText('עמוד קודם','Previous page')}">${localText('❯','❮')}</button>
        <button id="play-book"></button>
        <button id="next-page" aria-label="${localText('עמוד הבא','Next page')}">${localText('❮','❯')}</button>
      </div>
      <div class="reader-options">
        <label><input type="checkbox" id="continuous" checked> ${localText('המשך לעמוד הבא','Continue to next page')}</label>
        <select id="speed" aria-label="${localText('מהירות','Speed')}">
          <option value="0.62">${localText('לאט','Slow')}</option>
          <option value="0.86" selected>${localText('רגיל','Normal')}</option>
          <option value="1">${localText('מהר','Fast')}</option>
        </select>
        <span id="position" dir="ltr"></span>
      </div>
      <div role="status" id="audio-status"></div>
    </div>
    <div id="book-lines"></div>`);
  const find = id => root.querySelector('#' + id);
  const chapter = find('chapter'), selector = find('book-page'), lines = find('book-lines');
  const play = find('play-book'), message = find('audio-status');
  let current = Math.max(0,pages.findIndex(p => p.page === pageNumber));
  let line = lineNumber;
  let playing = false;
  groups.forEach(([start, he, en], i) => {
    chapter.add(new Option(localText(he,en), i));
    const group = document.createElement('optgroup');
    group.label = localText(he,en);
    pages.forEach(({page, title}, j) => {
      if (page >= start && page < (groups[i+1]?.[0] || Infinity))
        group.append(new Option(page + ' · ' + title, j));
    });
    selector.append(group);
  });
  function highlight() {
    [...lines.children].forEach((row, i) => row.setAttribute('aria-current', String(i === line)));
    find('position').textContent = (line + 1) + ' / ' + lines.children.length;
    play.textContent = playing ? localText('■ עצירה','■ Stop') : localText('▶ השמעה ברצף','▶ Play in order');
    const active = lines.children[line];
    const panel = root.querySelector('.reader-panel');
    const top = getComputedStyle(panel).position === 'sticky'
      ? panel.getBoundingClientRect().bottom : app.getBoundingClientRect().top;
    const bottom = app.getBoundingClientRect().bottom;
    const box = active.getBoundingClientRect();
    if (box.bottom > bottom) app.scrollTop += box.bottom - bottom + 10;
    else if (box.top < top) app.scrollTop += box.top - top - 8;
  }
  function draw() {
    const {page, items} = pages[current];
    selector.value = current;
    chapter.value = groups.filter(([start]) => page >= start).length - 1;
    find('prev-page').disabled = current === 0;
    find('next-page').disabled = current === pages.length - 1;
    lines.replaceChildren();
    items.forEach((item, i) => {
      const button = document.createElement('button');
      button.className = 'book-line';
      button.innerHTML = '<small dir="ltr"></small><span><b lang="ko" dir="ltr"></b></span><span aria-hidden="true">▶</span>';
      button.firstChild.textContent = item.role || String(i+1).padStart(2,'0');
      button.querySelector('b').textContent = item.ko;
      button.onclick = () => { line = i; start(false); };
      lines.append(button);
    });
    app.scrollTop = 0;
    highlight();
  }
  function stop() {
    stopListening();
    playing = false;
    message.textContent = '';
    highlight();
  }
  function move(index) {
    stop();
    current = index;
    line = 0;
    draw();
  }
  function start(sequence) {
    stopListening();
    const id = playbackId;
    playing = true;
    message.textContent = '';
    function read() {
      if (id !== playbackId || !root.isConnected) return;
      highlight();
      const items = pages[current].items;
      speak(koreanReading(items[line]), Number(find('speed').value), 'ko-KR', () => {
        if (id !== playbackId) return;
        stop();
        message.textContent = voiceError();
      }, () => {
        if (id !== playbackId) return;
        if (!sequence) return stop();
        advanceTimer = setTimeout(() => {
          if (id !== playbackId || !root.isConnected) return;
          if (line + 1 < items.length) line++;
          else if (find('continuous').checked && current + 1 < pages.length) {
            current++;
            line = 0;
            draw();
          } else {
            line = 0;
            stop();
            message.textContent = localText('ההשמעה הסתיימה', 'Playback complete');
            return;
          }
          read();
        }, 520);
      });
    }
    read();
  }
  selector.onchange = () => move(Number(selector.value));
  chapter.onchange = () => move(pages.findIndex(p => p.page === groups[chapter.value][0]));
  find('prev-page').onclick = () => move(current - 1);
  find('next-page').onclick = () => move(current + 1);
  play.onclick = () => playing ? stop() : start(true);
  draw();
}
