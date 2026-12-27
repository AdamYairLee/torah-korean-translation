// Search stays local. Keep display text separate from the normalized index.
let lookupRequest;
function searchKey(text) {
  return (text || '').normalize('NFC').toLowerCase()
    .replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}
async function buildLookup() {
  const files = ['daily','pronunciation','business','kdrama','curriculum'];
  const responses = await Promise.allSettled([...files.map(f => loadJson('data/' + f + '.json')), loadBook()]);
  const unique = new Map();
  const bookLines = new Map();
  function add(item, section) {
    const he = item.he || item.he_sound || '';
    const key = searchKey(item.ko) + '|' + searchKey(he);
    const existing = unique.get(key);
    if (existing) {
      if (item.en && !existing.en) existing.en = item.en;
      return;
    }
    unique.set(key, {...item, he, section});
  }
  responses.forEach((response, i) => {
    if (response.status !== 'fulfilled') return;
    if (i === files.length) {
      response.value.forEach(({page, items}) => items.forEach((item, line) => {
        const key = searchKey(item.ko);
        // Prefer a dialogue or word list over an earlier spelling example.
        const priority = (page >= 125 && page <= 133) || (page >= 59 && page <= 85 && page % 2 === 1);
        if (!bookLines.has(key) || (priority && !bookLines.get(key).priority))
          bookLines.set(key, {page, line, item, priority});
      }));
    } else response.value.forEach(item => add(item, files[i]));
  });
  if (typeof GAME_WORD_GROUPS !== 'undefined') {
    GAME_WORD_GROUPS.forEach(group => group.words.forEach(w => add({...w,ko:w.korean},'game')));
  }
  // Link to exact Korean text without adding book translations to the index.
  const remaining = new Map(bookLines);
  for (const item of unique.values()) {
    const key = searchKey(item.ko);
    const link = bookLines.get(key);
    if (!link) continue;
    item.page = link.page;
    item.line = link.line;
    remaining.delete(key);
  }
  for (const {item, page, line} of remaining.values()) add({...item, page, line}, 'book');
  const rows = [...unique.values()].map(item => ({
    ...item, keys: [item.ko, item.he, item.en, item.roman].map(searchKey)
  }));
  const partial = responses.some(r => r.status === 'rejected');
  if (partial) lookupRequest = null;
  return {rows, partial};
}

function mountLookup(root, initial) {
  const label = localText('חיפוש בעברית או בקוריאנית', 'Search Korean or Hebrew');
  root.dir = localText('rtl','ltr');
  root.innerHTML = '<div class="lookup-bar" role="search">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>' +
    '<input id="lookup-input" type="text" dir="auto" enterkeyhint="search" maxlength="200" autocomplete="off" spellcheck="false">' +
    '<button id="clear-lookup" hidden>×</button></div>' +
    '<div id="matches" hidden><div class="lookup-summary"><span role="status"></span><button id="read-query"></button></div>' +
    '<div id="lookup-error" role="alert"></div><div id="lookup-list"></div><button id="more"></button></div>';
  const find = s => root.querySelector(s);
  const input = find('input'), clear = find('#clear-lookup'), results = find('#matches');
  const list = find('#lookup-list'), info = find('[role="status"]'), more = find('#more');
  const error = find('#lookup-error'), listen = find('#read-query');
  input.placeholder = localText('חיפוש בעברית · 한국어 검색','Korean or Hebrew · 검색');
  input.setAttribute('aria-label', label);
  clear.setAttribute('aria-label', localText('ניקוי וחזרה לתפריט','Clear and return to menu'));
  listen.textContent = localText('▶ השמעת החיפוש','▶ Read input');
  more.textContent = localText('תוצאות נוספות','More results');
  function say(text, lang, rate) {
    error.textContent = '';
    speak(text,rate,lang,() => { error.textContent = voiceError(); });
  }
  listen.onclick = () => {
    const raw = input.value.trim();
    if (/^[^\p{L}]*\p{Script=Hebrew}/u.test(raw)) say(raw,'he-IL',0.88);
    else say(koreanReading({ko:raw}), 'ko-KR', 0.86);
  };
  function card(row) {
    const el = document.createElement('article');
    el.className = 'result-row';
    el.innerHTML = '<div class="result-source"></div><b lang="ko" dir="ltr"></b>' +
      '<div lang="he" dir="rtl"></div><div class="roman" dir="ltr"></div><div class="result-controls"></div>';
    const source = el.firstChild;
    const section = {pronunciation:'realConversation', curriculum:'mainCourse', game:'supportTitle'}[row.section] || row.section;
    source.textContent = section === 'book' ? '' : t(section);
    el.querySelector('b').textContent = row.ko;
    el.querySelector('[lang="he"]').textContent = row.he;
    el.querySelector('.roman').textContent = [row.roman, !isHebrewMode() && row.en].filter(Boolean).join(' · ');
    function button(parent, text, fn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = text;
      btn.onclick = fn;
      parent.append(btn);
    }
    if (row.page) button(source, localText('ספר 1 · עמ׳ ', 'Book 1 · p. ') + row.page, () => openBook(row.page, row.line));
    const controls = el.lastChild;
    button(controls, '▶ 한국어', () => say(koreanReading(row),'ko-KR',0.86));
    button(controls, localText('לאט','Slow'), () => say(koreanReading(row),'ko-KR',0.6));
    if (row.he) button(controls, '▶ עברית', () => say(row.he,'he-IL',0.88));
    return el;
  }
  let timer, version = 0;
  async function search(query, id) {
    try {
      const {rows, partial} = await (lookupRequest ||= buildLookup());
      if (!root.isConnected || id !== version) return;
      const hits = [];
      for (const row of rows) {
        let score = Infinity;
        for (const key of row.keys) {
          const index = key.indexOf(query);
          if (index >= 0) score = Math.min(score, (key === query ? 0 : index === 0 ? 1 : 2) * 10000 + key.length);
        }
        if (score !== Infinity) hits.push({row,score});
      }
      hits.sort((a,b) => a.score - b.score);
      info.textContent = hits.length ? localText('תוצאות: ', 'Results: ') + hits.length
        : localText('אין התאמה בחומר הלימוד', 'No match in the lessons');
      if (partial) info.textContent += localText(' · חלק מהתוכן לא נטען',' · Some lessons are unavailable');
      let shown = 0;
      function append() {
        const next = hits.slice(shown, shown+12);
        list.append(...next.map(hit => card(hit.row)));
        shown += next.length;
        more.hidden = shown >= hits.length;
      }
      more.onclick = append;
      append();
    } catch (_) {
      lookupRequest = null;
      if (id === version) info.textContent = localText('החיפוש נכשל. נסו שוב.', 'Search unavailable. Please retry.');
    }
  }
  function update() {
    clearTimeout(timer);
    const id = ++version;
    const query = searchKey(input.value);
    clear.hidden = !input.value;
    results.hidden = !query;
    root.classList.toggle('searching', !!query);
    list.replaceChildren();
    error.textContent = '';
    more.hidden = true;
    listen.hidden = !/[가-힣ㄱ-ㅣא-ת]/.test(input.value);
    app.scrollTop = 0;
    if (!query) return;
    info.textContent = localText('מחפש…','Searching…');
    timer = setTimeout(() => search(query,id), 110);
  }
  input.oninput = e => { if (!e.isComposing) update(); };
  input.oncompositionend = update;
  input.onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === 'Escape') clear.click();
    if (e.key === 'Enter') input.blur();
  };
  clear.onclick = () => { stopListening(); input.value = ''; update(); input.blur(); };
  input.value = initial;
  update();
}
