{
const $app = document.getElementById('app'), $who = document.getElementById('who');
const DEMO = !!self.IS_DEMO;
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e;
};
const mem = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
async function api(req) {
  if (DEMO) return JSON.parse(JSON.stringify(Core.handle(req, DemoStore)));
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 40000);
  try { const r = await fetch(self.SERVER, { method: 'POST', body: JSON.stringify(req), signal: stop.signal, credentials: 'omit' }); return await r.json(); }
  catch { return { ok: false, error: 'Nav savienojuma ar serveri. Pārbaudiet internetu un mēģiniet vēlreiz.' }; }
  finally { clearTimeout(t); }
}
async function busy(btn, text, fn) { const old = btn.textContent; btn.disabled = true; btn.textContent = text; try { return await fn(); } finally { btn.disabled = false; btn.textContent = old; } }
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
const KIND = { name: 'Nosaukums', count: 'Skriemeļu skaits', range: 'Apzīmējums (no–līdz)', curve: 'Izliekuma nosaukums' };
const pic = id => PICS.find(p => p.id === id);
const demoBar = t => DEMO ? h('div', { className: 'demo' }, t) : null;
const show = (...k) => { $app.replaceChildren(...k.filter(Boolean)); };
const term = s => { const m = /^(.*?) (\(.*\))$/.exec(s); return m ? [m[1] + ' ', h('em', {}, m[2])] : [s]; };
const short = s => s.replace(/ \(.*\)$/, '');

function map(p, boxProps) {
  return h('div', { className: 'map' }, h('img', { src: p.img, width: p.w, height: p.h, alt: 'Attēls: ' + p.title }),
    p.boxes.map(b => { const x = boxProps(b); return h('button', { type: 'button', className: 'box ' + (x.text && b.b[2] / p.w < .12 ? 'slim ' : '') + (x.cls || ''), 'aria-label': x.label, onclick: x.go,
      style: `left:${b.b[0] / p.w * 100}%;top:${b.b[1] / p.h * 100}%;width:${b.b[2] / p.w * 100}%;height:${b.b[3] / p.h * 100}%` }, h('b', {}, String(b.n)), x.text ? h('span', {}, x.text) : null); }));
}
function crop(p, b) {
  const e = h('div', { className: 'crop', role: 'img', 'aria-label': 'Palielināts attēls: struktūra, uz kuru rāda ' + b.n + '. ailīte' });
  const draw = () => {
    const W = e.clientWidth, H = e.clientHeight; if (!W) return;
    const s = Math.min(W / b.v, H / (b.v * .55)), cx = b.t.reduce((a, t) => a + t[0], 0) / b.t.length, cy = b.t.reduce((a, t) => a + t[1], 0) / b.t.length;
    const cl = (v, min) => Math.min(0, Math.max(min, v)), x = cl(W / 2 - cx * s, W - p.w * s), y = cl(H / 2 - cy * s, H - p.h * s);
    e.style.backgroundImage = `url(${p.img})`; e.style.backgroundSize = p.w * s + 'px'; e.style.backgroundPosition = `${x}px ${y}px`;
    e.replaceChildren(...b.t.map(t => h('i', { style: `left:${t[0] * s + x}px;top:${t[1] * s + y}px` })));
  };
  const cropSize = new ResizeObserver(draw); cropSize.observe(e); return e;
}

/* ---------- Students ---------- */
let S = mem.get('anat-darbs');
const keep = () => mem.set('anat-darbs', S);
const filled = b => b.fields.every(f => (S.answers[f.id] || '').trim());

function start() {
  $who.textContent = '';
  const err = h('p', { className: 'err', role: 'alert' });
  const name = h('input', { id: 'vards', autocomplete: 'name', required: true, maxLength: 60 });
  const code = h('input', { id: 'kods', autocomplete: 'off', required: true, maxLength: 20, autocapitalize: 'characters', value: DEMO ? 'DEMO' : '' });
  const go = h('button', { className: 'main', type: 'submit' }, 'Sākt testu');
  show(demoBar('Izmēģinājuma lapa: grupas kods ir DEMO, darbi paliek tikai šajā pārlūkā.'),
    h('div', { className: 'start' }, h('div', { className: 'pic' }),
      h('form', { onsubmit: async ev => {
        ev.preventDefault(); err.textContent = '';
        const r = await busy(go, 'Atver testu…', () => api({ act: 'start', code: code.value }));
        if (!r.ok) { err.textContent = r.error; return; }
        S = { id: newId(), name: name.value.trim(), code: code.value.trim(), mode: r.mode, pics: r.pics, options: r.options, answers: {}, tab: r.pics[0] }; keep(); quiz(innerWidth > 900 ? 1 : 0);
      } },
        h('h1', {}, 'Anatomijas tests masieriem'),
        h('p', {}, 'Pieskarieties ailītei attēlā, atbildiet un beigās nododiet darbu. Atbildes saglabājas šajā ierīcē, arī ja lapa aizveras.'),
        h('label', {}, 'Vārds un uzvārds', name), h('label', {}, 'Grupas kods ', h('small', {}, 'to iedos eksaminators'), code), err, go,
        h('p', { className: 'quiet' }, 'Jūsu vārdu, atbildes un rezultātu redz tikai eksaminators. ', h('a', { href: '#eksaminators' }, 'Esmu eksaminators')))));
}

function quiz(at) {
  const p = pic(S.tab), all = S.pics.flatMap(i => pic(i).boxes), full = all.filter(filled).length;
  $who.textContent = S.name;
  const tabs = h('div', { className: 'tabs', role: 'tablist' }, S.pics.map(i => { const q = pic(i); return h('button', { type: 'button', role: 'tab', 'aria-selected': String(i === S.tab), onclick: () => { S.tab = i; keep(); quiz(innerWidth > 900 ? 1 : 0); scrollTo(0, 0); } }, q.title, h('small', {}, q.boxes.filter(filled).length + ' no ' + q.boxes.length)); }));
  const boxes = map(p, b => ({ cls: (filled(b) ? 'full' : '') + (b.n === at ? ' now' : ''), go: () => quiz(b.n), text: b.fields.map(f => S.answers[f.id]).filter(Boolean).map(short).join(', '),
    label: `${b.n}. ailīte, ${filled(b) ? 'aizpildīta' : 'tukša'}` }));
  const err = h('p', { className: 'err', role: 'alert' });
  const send = h('button', { className: 'main', type: 'button' }, 'Nodot darbu');
  let sure = false;
  send.onclick = async () => {
    const miss = all.length - full;
    if (!sure) { sure = true; err.textContent = miss ? `Vēl nav aizpildītas ${miss} ailītes. Tukšās skaitīs kā kļūdas.` : 'Pēc nodošanas atbildes vairs nevarēs mainīt.'; send.textContent = 'Jā, nodot darbu'; return; }
    const r = await busy(send, 'Nodod…', () => api({ act: 'submit', id: S.id, name: S.name, code: S.code, mode: S.mode, pics: S.pics, answers: S.answers }));
    if (!r.ok) { err.textContent = r.error + ' Atbildes ir saglabātas šajā ierīcē.'; return; }
    S.sent = true; S.result = r.result; keep(); done(); scrollTo(0, 0);
  };
  show(demoBar('Izmēģinājuma lapa'), tabs, h('div', { className: 'work quiz' },
    h('div', {}, boxes, h('div', { className: 'finish panel', style: 'margin-top:16px' }, h('p', {}, h('b', {}, `Aizpildītas ${full} no ${all.length} ailītēm`)), err, h('div', { className: 'row' }, send))),
    at ? step(p, p.boxes[at - 1]) : null));
}

function step(p, b) {
  const mark = () => { // atjauno attēlu, nepārzīmējot atbilžu lauku
    const el = document.querySelectorAll('.box')[b.n - 1], txt = b.fields.map(f => S.answers[f.id]).filter(Boolean).map(short).join(', ');
    el.classList.toggle('full', filled(b)); el.classList.toggle('slim', !!txt && b.b[2] / p.w < .12); el.replaceChildren(h('b', {}, String(b.n)), ...(txt ? [h('span', {}, txt)] : []));
    const all = S.pics.flatMap(i => pic(i).boxes); document.querySelector('.finish b').textContent = `Aizpildītas ${all.filter(filled).length} no ${all.length} ailītēm`;
    document.querySelector('.tabs [aria-selected=true] small').textContent = p.boxes.filter(filled).length + ' no ' + p.boxes.length;
  };
  const field = f => {
    const q = b.fields.length > 1 || f.kind === 'curve' ? KIND[f.kind] : 'Kas šī ir par struktūru?';
    if (S.mode === 'write') return h('label', {}, q, h('input', { id: 'a-' + f.id, value: S.answers[f.id] || '', maxLength: 100, autocomplete: 'off', spellcheck: false, inputMode: 'text',
      placeholder: f.kind === 'range' ? 'piemēram, X1–X9' : f.kind === 'count' ? 'skaitlis' : 'latviski vai latīniski', oninput: e => { S.answers[f.id] = e.target.value; keep(); mark(); }, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); next(); } } }));
    const box = h('div', { className: 'opts' + (f.kind === 'count' || f.kind === 'range' ? ' short' : ''), role: 'group', 'aria-label': q },
      S.options[p.id][f.kind].map(o => h('button', { type: 'button', 'aria-pressed': String(S.answers[f.id] === o), onclick: e => {
        const on = S.answers[f.id] !== o; if (on) S.answers[f.id] = o; else delete S.answers[f.id];
        for (const x of box.children) x.setAttribute('aria-pressed', 'false'); e.currentTarget.setAttribute('aria-pressed', String(on)); keep(); mark();
      } }, term(o))));
    return h('div', {}, h('p', { className: 'q' }, q), box);
  };
  const go = n => { quiz(n); document.querySelector('.panel.step')?.scrollTo(0, 0); };
  const next = () => {
    if (b.n < p.boxes.length) return go(b.n + 1);
    const i = S.pics.indexOf(p.id); if (i < S.pics.length - 1) { S.tab = S.pics[i + 1]; keep(); go(1); } else { quiz(0); document.querySelector('.finish').scrollIntoView({ block: 'center' }); }
  };
  const last = b.n === p.boxes.length, end = last && S.pics.at(-1) === p.id;
  return h('section', { className: 'panel step', 'aria-label': b.n + '. ailīte' },
    h('div', { className: 'head' }, h('h2', {}, b.n + '. ailīte'), h('button', { type: 'button', className: 'close', 'aria-label': 'Aizvērt', onclick: () => quiz(0) }, '×')),
    b.hint ? h('p', { className: 'soft' }, b.hint) : null, crop(p, b), b.fields.map(field),
    h('div', { className: 'nav' }, h('button', { type: 'button', disabled: b.n === 1, onclick: () => go(b.n - 1) }, 'Iepriekšējā'), h('button', { type: 'button', className: 'main', onclick: next }, end ? 'Uz nodošanu' : last ? 'Nākamais attēls' : 'Nākamā')));
}

const bars = (by, ids) => h('div', { className: 'bars' }, ids.filter(i => by[i]).map(i => h('div', { className: 'bar' }, h('span', {}, pic(i).title), h('b', {}, by[i][0] + ' no ' + by[i][1]), h('i', { style: `--w:${by[i][0] / by[i][1] * 100}%` }))));
function done() {
  $who.textContent = S.name; const r = S.result;
  show(demoBar('Izmēģinājuma lapa'), h('div', { className: 'done' }, h('h2', {}, 'Darbs ir nodots'),
    r ? [h('p', { className: 'big' }, r.pct + ' %'), h('p', {}, `Pareizi ${r.ok} no ${r.all} atbildēm. Eksaminators vērtējumu vēl var precizēt.`), bars(r.by, S.pics)] : h('p', {}, 'Rezultātu paziņos eksaminators.'),
    h('div', { className: 'row' }, h('button', { type: 'button', onclick: () => { S = null; mem.set('anat-darbs', null); start(); } }, 'Sākt jaunu darbu'))));
}

/* ---------- Eksaminators ---------- */
let pw = '', A = null, view = 'list', openId = null, poll = 0;
try { pw = sessionStorage.getItem('anat-pw') || ''; } catch {}
async function admin(req = { act: 'admin' }) { const r = await api({ ...req, pw }); if (r.ok) A = r; return r; }

function login(msg) {
  $who.textContent = 'Eksaminators';
  const err = h('p', { className: 'err', role: 'alert' }, msg || ''), i = h('input', { type: 'password', autocomplete: 'current-password', required: true }), go = h('button', { className: 'main', type: 'submit' }, 'Atvērt darbus');
  show(demoBar('Izmēģinājuma lapa: parole ir demo, studenti ir izdomāti.'), h('div', { className: 'start' }, h('div', { className: 'pic' }), h('form', { onsubmit: async e => {
    e.preventDefault(); pw = i.value.trim(); const r = await busy(go, 'Atver…', () => admin()); if (!r.ok) { err.textContent = r.error; return; }
    try { sessionStorage.setItem('anat-pw', pw); } catch {} view = 'list'; board();
  } }, h('h1', {}, 'Eksaminatora lapa'), h('label', {}, 'Parole', i), err, go, h('p', { className: 'quiet' }, h('a', { href: '#tests' }, 'Uz studentu lapu')))));
}
const when = t => new Date(t).toLocaleString('lv-LV', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const fieldList = ids => ids.flatMap(i => fieldsOf(pic(i)).map(f => ({ ...f, p: pic(i) })));
const fname = f => `${f.p.title}, ${f.n}. ailīte` + (f.kind === 'count' ? ' (skaits)' : f.kind === 'range' ? ' (apzīmējums)' : '');

function board() {
  $who.textContent = 'Eksaminators';
  if (view === 'work') { const w = A.works.find(x => x.id === openId); if (w) return work(w); view = 'list'; }
  if (view === 'set') return settings();
  if (view === 'key') return keys();
  const W = [...A.works].sort((a, b) => b.time < a.time ? -1 : 1), avg = W.length ? Math.round(W.reduce((s, w) => s + w.pct, 0) / W.length) : 0;
  const hard = fieldList(PICS.map(p => p.id)).map(f => { const n = W.filter(w => f.id in w.marks); return { f, all: n.length, bad: n.filter(w => !w.marks[f.id]).length }; }).filter(x => x.bad).sort((a, b) => b.bad / b.all - a.bad / a.all || b.bad - a.bad).slice(0, 10);
  const note = h('p', { className: 'soft', role: 'status' });
  const upd = h('button', { type: 'button', onclick: async () => { const r = await busy(upd, 'Atjauno…', () => admin()); r.ok ? board() : note.textContent = r.error; } }, 'Atjaunot');
  show(demoBar('Izmēģinājuma lapa: studenti ir izdomāti.'), h('div', { className: 'ex' },
    h('div', { className: 'sum' }, h('span', {}, h('strong', {}, String(W.length)), W.length % 10 === 1 && W.length % 100 !== 11 ? 'nodots darbs' : 'nodoti darbi'), W.length ? h('span', {}, h('strong', {}, avg + ' %'), 'vidējais rezultāts') : null, h('span', { className: A.settings.open ? '' : 'err' }, A.settings.open ? 'Tests ir atvērts, kods ' : 'Tests ir slēgts, kods ', h('b', {}, A.settings.code))),
    h('div', { className: 'row' }, upd, h('button', { type: 'button', onclick: () => { view = 'set'; board(); } }, 'Iestatījumi un QR kods'), h('button', { type: 'button', onclick: () => { view = 'key'; board(); } }, 'Atbilžu atslēga'),
      h('button', { type: 'button', onclick: async () => { const t = [['Vārds', 'Laiks', 'Pareizi', 'No', '%'], ...W.map(w => [w.name, when(w.time), w.ok, w.all, w.pct])].map(r => r.join('\t')).join('\n'); try { await navigator.clipboard.writeText(t); note.textContent = 'Tabula nokopēta. Ielīmējiet to Excel vai WhatsApp.'; } catch { note.textContent = 'Pārlūks neļāva kopēt.'; } } }, 'Kopēt tabulu')), note,
    h('div', { className: 'two' },
      h('section', {}, h('h2', { style: 'margin-bottom:12px' }, 'Studentu darbi'), W.length ? h('div', { className: 'list' }, W.map(w => h('button', { type: 'button', onclick: () => { view = 'work'; openId = w.id; board(); scrollTo(0, 0); } }, h('b', {}, w.name), h('span', { className: 'pct' }, w.pct + ' %'), h('span', { className: 'soft' }, `${when(w.time)}, pareizi ${w.ok} no ${w.all}`)))) : h('p', {}, 'Vēl neviens darbs nav nodots. Iedodiet studentiem saiti un grupas kodu no iestatījumiem.')),
      hard.length ? h('section', {}, h('h2', { style: 'margin-bottom:12px' }, 'Kur kļūdās visvairāk'), h('div', { className: 'bars' }, hard.map(x => h('div', { className: 'bar' }, h('span', {}, short(A.key[x.f.id].s), h('span', { className: 'soft', style: 'display:block' }, fname(x.f))), h('b', {}, `${x.bad} no ${x.all}`), h('i', { style: `--w:${x.bad / x.all * 100}%;--c:var(--bad)` }))))) : null)));
}
const back = () => h('button', { type: 'button', onclick: () => { view = 'list'; board(); scrollTo(0, 0); } }, 'Atpakaļ uz sarakstu');

function work(w) {
  const err = h('p', { className: 'err', role: 'alert' });
  let sure = false;
  const del = h('button', { type: 'button', className: 'danger', onclick: async () => { if (!sure) { sure = true; del.textContent = 'Tiešām dzēst? To nevar atsaukt'; return; } const r = await busy(del, 'Dzēš…', () => admin({ act: 'delete', id: w.id })); if (r.ok) { view = 'list'; board(); } else err.textContent = r.error; } }, 'Dzēst darbu');
  const row = f => { const ok = w.marks[f.id], a = w.answers[f.id];
    const b = h('button', { type: 'button', onclick: async () => { const y = scrollY, r = await busy(b, 'Saglabā…', () => admin({ act: 'override', id: w.id, field: f.id, value: !ok })); if (r.ok) { board(); scrollTo(0, y); } else { err.textContent = r.error; err.scrollIntoView(); } } }, ok ? 'Neieskaitīt' : 'Ieskaitīt');
    return h('div', { className: 'ans ' + (ok ? 'ok' : 'no') }, h('b', {}, f.n + '.'), h('div', {}, h('div', { className: 't' }, (ok ? '✓ ' : '✗ ') + (a || 'nav atbildes')), !ok || a !== A.key[f.id].s ? h('div', { className: 'soft' }, 'Pareizi: ' + A.key[f.id].s) : null, w.over && f.id in w.over ? h('div', { className: 'soft' }, 'Labots ar roku') : null), b); };
  show(demoBar('Izmēģinājuma lapa: studenti ir izdomāti.'), h('div', { className: 'ex' }, h('div', { className: 'row' }, back(), del), err,
    h('div', { className: 'sum' }, h('h2', { style: 'width:100%' }, w.name), h('span', {}, h('strong', {}, w.pct + ' %'), `pareizi ${w.ok} no ${w.all}`), h('span', { className: 'soft' }, `${when(w.time)}, ${w.mode === 'write' ? 'rakstīja pats' : 'izvēlējās no variantiem'}`)),
    w.pics.map(pic).map(p => h('section', { className: 'two' }, h('div', {}, h('h2', { style: 'margin-bottom:12px' }, `${p.title}: ${w.by[p.id][0]} no ${w.by[p.id][1]}`), map(p, b => { const ok = b.fields.every(f => w.marks[f.id]); return { cls: ok ? 'good' : 'wrong', text: b.fields.map(f => w.answers[f.id]).filter(Boolean).map(short).join(', ') || '–', label: `${b.n}. ailīte: ${ok ? 'pareizi' : 'kļūda'}`, go: () => document.getElementById('r-' + b.fields[0].id).scrollIntoView({ block: 'center' }) }; })),
      h('div', {}, fieldsOf(p).map(f => { const e = row(f); e.id = 'r-' + f.id; return e; }))))));
}

function settings() {
  const s = A.settings, err = h('p', { role: 'status', className: 'err' });
  const radio = (v, t) => h('label', { className: 'choice' }, h('input', { type: 'radio', name: 'mode', value: v, checked: s.mode === v }), t);
  const tick = (id, t, on) => h('label', { className: 'choice' }, h('input', { type: 'checkbox', id, checked: on }), t);
  const code = h('input', { value: s.code, maxLength: 20 }), go = h('button', { type: 'submit', className: 'main' }, 'Saglabāt');
  const url = location.href.split('#')[0], qr = h('div', { className: 'qr' });
  if (!DEMO) { const q = qrcode(0, 'M'); q.addData(url); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  show(demoBar('Izmēģinājuma lapa'), h('div', { className: 'ex' }, h('div', { className: 'row' }, back()), h('div', { className: 'two' },
    h('form', { className: 'set', onsubmit: async e => { e.preventDefault(); err.textContent = ''; const f = e.currentTarget;
      const r = await busy(go, 'Saglabā…', () => admin({ act: 'settings', settings: { mode: f.elements.mode.value, code: code.value, open: f.querySelector('#s-open').checked, showResult: f.querySelector('#s-res').checked, pics: PICS.map(p => p.id).filter(i => f.querySelector('#s-' + i).checked) } }));
      if (r.ok) { view = 'list'; board(); } else err.textContent = r.error; } },
      h('h2', {}, 'Iestatījumi'), h('fieldset', {}, h('legend', {}, 'Kā studenti atbild'), radio('choice', 'Izvēlas no variantiem (viegls tests)'), radio('write', 'Raksta paši (grūtāks tests)')),
      h('fieldset', {}, h('legend', {}, 'Attēli testā'), PICS.map(p => tick('s-' + p.id, p.title, s.pics.includes(p.id)))),
      h('label', {}, 'Grupas kods', code), h('div', {}, tick('s-open', 'Tests ir atvērts, darbus var nodot', s.open), tick('s-res', 'Students pēc nodošanas uzreiz redz savus %', s.showResult)), err, h('div', {}, go)),
    h('section', { className: 'set' }, h('h2', {}, 'Kā iedot testu studentiem'), DEMO ? h('p', {}, 'Kad lapa būs publicēta, šeit būs saite un QR kods.') : [qr, h('p', { className: 'link' }, url)], h('p', {}, 'Grupas kods: ', h('b', {}, s.code))))));
}

function keys() {
  const row = f => { const k = A.key[f.id], d = h('details', { id: 'k-' + f.id });
    const s = h('input', { value: k.s, maxLength: 100 }), a = h('textarea', { rows: 3, value: k.a.join(', ') }), err = h('p', { role: 'status', className: 'soft' }), go = h('button', { type: 'submit', className: 'main' }, 'Saglabāt');
    d.append(h('summary', {}, `${f.n}. ${f.kind === 'count' ? 'skaits: ' : f.kind === 'range' ? 'apzīmējums: ' : ''}`, h('b', {}, k.s)), h('form', { className: 'set', onsubmit: async e => { e.preventDefault(); const r = await busy(go, 'Saglabā…', () => admin({ act: 'key', field: f.id, s: s.value, a: a.value.split(','), keepOld: true })); err.textContent = r.ok ? 'Saglabāts, visi darbi pārrēķināti.' : r.error; if (r.ok) { d.querySelector('summary b').textContent = r.key[f.id].s; a.value = r.key[f.id].a.join(', '); } } },
      h('label', {}, 'Pareizā atbilde', s), h('label', {}, 'Der arī ', h('small', {}, 'atdaliet ar komatu'), a), err, h('div', {}, go))); return d; };
  show(demoBar('Izmēģinājuma lapa'), h('div', { className: 'ex' }, h('div', { className: 'row' }, back()), h('div', {}, h('h2', {}, 'Atbilžu atslēga'), h('p', { className: 'soft', style: 'margin-top:8px;max-width:65ch' }, 'Rakstot pašiem, garumzīmes un sīkas drukas kļūdas neskaita. Pieskarieties rindai, lai labotu.')),
    PICS.map(p => h('section', { className: 'two' }, map(p, b => ({ cls: 'full', text: b.fields.map(f => short(A.key[f.id].s)).join(', '), label: `${b.n}. ailīte`, go: () => { const d = document.getElementById('k-' + b.fields[0].id); d.open = true; d.scrollIntoView({ block: 'center' }); } })), h('div', {}, h('h2', { style: 'margin-bottom:8px' }, p.title), fieldsOf(p).map(row))))));
}

async function route() {
  clearInterval(poll);
  if (!DEMO && !self.SERVER) return show(h('div', { className: 'done' }, h('h2', {}, 'Tests vēl nav atvērts'), h('p', {}, 'Lapa ir sagatavota, bet darbu nodošana vēl nav ieslēgta. Atveriet šo saiti vēlāk.')));
  if (location.hash === '#eksaminators') {
    if (!pw) return login();
    if (!A) { show(h('p', { className: 'wait' }, 'Ielādē darbus…')); const r = await admin(); if (!r.ok) { if (/Parole/.test(r.error)) pw = ''; return login(r.error); } }
    board();
    poll = setInterval(async () => { if (view === 'list' && !document.hidden && !DEMO) { const r = await admin(); if (r.ok && view === 'list' && location.hash === '#eksaminators') board(); } }, 30000);
  } else if (!S) start(); else if (S.sent) done(); else quiz(innerWidth > 900 ? 1 : 0);
}
addEventListener('hashchange', () => { if (DEMO) A = null; route(); scrollTo(0, 0); });
route();
}
