/* Shared behaviour for all demo sites: pages, cart, forms, messages. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { } }
};
const line = d => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  bag: line('<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  menu: line('<path d="M4 7h16M4 12h16M4 17h16"/>'), x: line('<path d="M6 6l12 12M18 6 6 18"/>'),
  heart: line('<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11Z"/>'),
  phone: line('<path d="M6 3h3l2 5-2.500 2a12 12 0 0 0 5.500 5.500l2-2.500 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2Z"/>')
};

/* Seeded random numbers, so pictures look the same on each visit */
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };

let toastT;
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t) }
  t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400);
}

/* Pages: #shop opens pages.shop(), #item-3 opens pages.item('3') */
let pages = {}, afterPage = () => { };
function show(first) {
  const [name, ...rest] = location.hash.slice(1).split('-'), key = pages[name] ? name : 'home';
  $('#app').innerHTML = pages[key](rest.join('-'));
  $$('.nav nav a').forEach(a => a.getAttribute('href') === '#' + key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('.nav nav')?.classList.remove('open'); $('.burger')?.setAttribute('aria-expanded', 'false');
  $('dialog.cart')?.close();
  if (first !== true) { scrollTo(0, 0); $('#app').focus({ preventScroll: true }) }
  afterPage(key, rest.join('-'));
}
function start(p, after) { pages = p; if (after) afterPage = after; addEventListener('hashchange', show); show(true) }

/* Clicks: any element with data-do="name" runs actions.name(element) */
const actions = {
  menu(b) { b.setAttribute('aria-expanded', $('.nav nav').classList.toggle('open')) },
  close(b) { b.closest('dialog').close() }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]');
  if (b && actions[b.dataset.do]) actions[b.dataset.do](b, e);
  if (e.target.matches('dialog')) e.target.close();
});

/* Redraw part of a page without losing keyboard focus */
function redraw(el, html) {
  const a = document.activeElement, k = a && el.contains(a) ? a.dataset.k : null; el.innerHTML = html;
  if (k) (el.querySelector(`[data-k="${CSS.escape(k)}"]`) || el.querySelector('button,a'))?.focus({ preventScroll: true });
}

/* Cart: find(id) must return {name, price, pic, note} */
function makeCart(key, find, fee, onChange = () => { }) {
  let items = store.get(key, {}); for (const k in items) if (!find(k)) delete items[k];
  const c = {
    qty: id => items[id] || 0,
    set(id, n) { n > 0 ? items[id] = Math.min(n, 20) : delete items[id]; store.set(key, items); c.draw(); onChange(id) },
    count: () => Object.values(items).reduce((a, b) => a + b, 0),
    sub: () => Object.entries(items).reduce((a, [k, n]) => a + find(k).price * n, 0),
    fee: () => c.count() ? fee(c.sub()) : 0, total: () => c.sub() + c.fee(),
    clear() { items = {}; store.set(key, items); c.draw(); onChange() },
    stepper: id => `<span class="step"><button data-do="less" data-id="${id}" data-k="l${id}" aria-label="Remove one ${esc(find(id).name)}">−</button><span>${c.qty(id)}</span><button data-do="more" data-id="${id}" data-k="m${id}" aria-label="Add one ${esc(find(id).name)}">+</button></span>`,
    sums: () => `<div class="sum"><span>Items</span><span>${inr(c.sub())}</span></div><div class="sum"><span>Delivery</span><span>${c.fee() ? inr(c.fee()) : 'Free'}</span></div><div class="sum big"><span>Total</span><span>${inr(c.total())}</span></div>`,
    draw() {
      $$('[data-count]').forEach(b => b.textContent = c.count() || '');
      const d = $('dialog.cart'); if (!d) return;
      redraw(d, `<div class="in"><header><h2 style="font-size:1.4rem">${d.dataset.title}</h2><button class="ico" data-do="close" data-k="x" aria-label="Close">${ICON.x}</button></header>
      <div class="list">${Object.keys(items).map(id => { const p = find(id); return `<div class="row"><div class="pic">${p.pic}</div><div><strong>${esc(p.name)}</strong><div class="small soft">${esc(p.note || '')}</div><div>${inr(p.price * items[id])}</div></div>${c.stepper(id)}</div>` }).join('') || `<div class="empty"><p>Nothing here yet. Add something you like and it will show up here.</p><button class="btn" data-do="close">Keep browsing</button></div>`}</div>
      ${c.count() ? `<footer>${c.sums()}<a class="btn hot full" style="margin-top:12px" href="#checkout">Go to checkout</a></footer>` : ''}</div>`);
    }
  };
  actions.more = b => c.set(b.dataset.id, c.qty(b.dataset.id) + 1);
  actions.less = b => c.set(b.dataset.id, c.qty(b.dataset.id) - 1);
  actions.cart = () => { c.draw(); $('dialog.cart').showModal() };
  c.draw(); return c;
}

/* Forms */
const field = (id, label, attrs = '', tag = 'input', inner = '') => `<div class="field"><label for="${id}">${label}</label><${tag} id="${id}" name="${id}" aria-describedby="${id}-e" ${attrs}>${tag === 'input' ? '' : inner + `</${tag}>`}<span class="err" id="${id}-e"></span></div>`;
const personFields = () => `<div class="two">${field('name', 'Your name', 'required autocomplete="name"')}${field('phone', 'Mobile number', 'required inputmode="numeric" autocomplete="tel" data-phone')}</div>`;
function check(form) {
  let bad;
  $$('input,select,textarea', form).forEach(i => {
    const out = $('#' + i.id + '-e'); if (!out) return;
    const v = i.value.trim(), l = $(`label[for="${i.id}"]`).textContent.toLowerCase();
    let m = i.required && !v ? `Enter ${l}` : '';
    if (!m && v && 'phone' in i.dataset && !/^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ''))) m = 'Enter a 10-digit mobile number';
    if (!m && v && 'pin' in i.dataset && !/^[1-9]\d{5}$/.test(v)) m = 'Enter a 6-digit PIN code';
    out.textContent = m; i.setAttribute('aria-invalid', !!m); if (m) bad ||= i;
  });
  bad?.focus(); return !bad;
}
const onForm = {};
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (check(f)) onForm[f.id]?.(f, Object.fromEntries(new FormData(f))) });

const pay = () => `<fieldset style="border:0;padding:0;margin:0 0 18px"><legend class="lab" style="margin-bottom:8px">How will you pay?</legend>${[['Cash on delivery', 1], ['UPI on delivery', 0]].map(([p, on], i) => `<label class="pick"><input type="radio" name="pay" value="${p}" id="pay${i}" ${on ? 'checked' : ''}>${p}</label>`).join('')}</fieldset>`;
const orderNo = p => p + Math.floor(1000 + Math.random() * 9000);
const demoNote = what => `<p class="soft small">This is a demo, so nothing was really sent. On your own website ${what}.</p>`;

/* Days for bookings: the next n days, using local time */
function nextDays(n, closed = -1) {
  const out = []; const d = new Date(); d.setHours(12, 0, 0, 0);
  while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== closed) out.push({ id: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, day: d.toLocaleDateString('en-IN', { weekday: 'short' }), date: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), long: d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) }) }
  return out;
}
const footer = (cols) => `<div class="wrap"><div class="cols">${cols}</div><p class="note">Demo website. The business name, people, prices, address and phone number are samples.</p></div>`;
