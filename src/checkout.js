// Demo checkout. Everything stays in this tab: there is no request, cookie or storage call.
import '@fontsource-variable/jost/wght.css';
import './style.css';
import './checkout.css';

const PRICE = 2499;
const $ = (s) => document.querySelector(s);
const form = $('#form');
const money = (c) => `$${(c / 100).toFixed(2)}`;
const digits = (v) => v.replace(/\D/g, '');
let qty = 1;

function renderTotals() {
  const t = money(PRICE * qty);
  $('#qty').textContent = qty;
  $('#subtotal').textContent = $('#total').textContent = t;
  $('#pay-label').textContent = `Pay ${t}`;
  $('#less').disabled = qty === 1;
  $('#more').disabled = qty === 5;
}
$('#less').onclick = () => { qty = Math.max(1, qty - 1); renderTotals(); };
$('#more').onclick = () => { qty = Math.min(5, qty + 1); renderTotals(); };
renderTotals();

// ---- formatting while typing, keeping the caret where the person left it ----
const FORMAT = {
  card: (d) => d.slice(0, 16).replace(/(.{4})(?=.)/g, '$1 '),
  exp: (d) => (d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2, 4)}` : d),
  cvc: (d) => d.slice(0, 4),
};
for (const id in FORMAT) {
  form.elements[id].addEventListener('input', (e) => {
    const i = e.target;
    const before = digits(i.value.slice(0, i.selectionStart)).length;
    i.value = FORMAT[id](digits(i.value));
    let pos = 0;
    for (let n = 0; pos < i.value.length && n < before; pos++) if (/\d/.test(i.value[pos])) n++;
    i.setSelectionRange(pos, pos);
  });
}

// ---- validation ----
const needs = (msg) => (v) => (v.trim() ? '' : msg);
const RULES = {
  email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Enter an email address, like name@example.com.'),
  name: needs('Enter the name for the parcel.'),
  address: needs('Enter a street and number.'),
  zip: needs('Enter a postcode.'),
  city: needs('Enter a city.'),
  card: (v) => (digits(v).length === 16 ? '' : 'Enter 16 digits. Any made-up number works.'),
  exp: (v) => {
    const [, m, y] = v.match(/^(\d\d)\/(\d\d)$/) || [];
    if (!m || +m < 1 || +m > 12) return 'Use MM/YY, like 08/30.';
    return new Date(2000 + +y, +m, 1) > new Date() ? '' : 'Pick a date in the future.';
  },
  cvc: (v) => (/^\d{3,4}$/.test(v) ? '' : 'Enter 3 or 4 digits.'),
};
for (const id in RULES) {
  const input = form.elements[id];
  const err = document.createElement('p');
  err.className = 'err';
  err.id = `${id}-err`;
  input.setAttribute('aria-describedby', err.id);
  input.after(err);
  input.addEventListener('blur', () => input.value && check(id));
  input.addEventListener('input', () => input.getAttribute('aria-invalid') === 'true' && check(id));
}
function check(id) {
  const msg = RULES[id](form.elements[id].value);
  form.elements[id].setAttribute('aria-invalid', String(!!msg));
  $(`#${id}-err`).textContent = msg;
  return !msg;
}

$('#fill').onclick = () => {
  const year = String(new Date().getFullYear() + 3).slice(2);
  const sample = { email: 'robin@example.com', name: 'Robin Sample', address: '12 Yarn Lane', zip: '1190', city: 'Vienna', card: '4242 4242 4242 4242', exp: `08/${year}`, cvc: '123' };
  for (const id in sample) {
    form.elements[id].value = sample[id];
    check(id);
  }
};

// ---- pretend payment ----
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('#pay').disabled) return;
  const bad = Object.keys(RULES).filter((id) => !check(id));
  if (bad.length) return form.elements[bad[0]].focus();

  $('#pay').disabled = true;
  $('#pay').classList.add('busy');
  $('#pay-label').textContent = 'Processing payment';
  $('#co').inert = true;
  setTimeout(finish, 1900);
});

function finish() {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const ref = [...crypto.getRandomValues(new Uint8Array(6))].map((n) => abc[n % abc.length]).join('');
  const first = form.elements.name.value.trim().split(/\s+/)[0];
  $('#ref').textContent = `HB-${ref}`;
  $('#sent-to').textContent = form.elements.email.value.trim();
  $('#paid').textContent = money(PRICE * qty);
  $('#done-text').textContent = `Thank you, ${first}. Your order for ${qty > 1 ? `${qty} crochet kits` : 'one crochet kit'} is confirmed.`;
  form.reset();
  document.startViewTransition ? document.startViewTransition(swap) : swap();
}
function swap() {
  $('#co').hidden = true;
  $('#done').hidden = false;
  document.title = 'Payment accepted: HobbyBox';
  scrollTo(0, 0);
  $('#done-title').focus({ preventScroll: true });
}
