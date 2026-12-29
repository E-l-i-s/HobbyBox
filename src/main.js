import '@fontsource-variable/jost/wght.css';
import 'lenis/dist/lenis.css';
import './style.css';
import Lenis from 'lenis';
import { drawSquare } from './square.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---- smooth scrolling ----
const lenis = reduced ? null : new Lenis({ autoRaf: true, lerp: 0.09, anchors: { duration: 1.6 } });

const ITEMS = [
  ['Crochet hook', '5.0 mm, a comfortable size for learning. It does all the work.'],
  ['Yarn', '100 g, worsted weight. Thick enough that you can see every stitch.'],
  ['Stitch markers', 'Four of them. Clip one on the first stitch of a round so you never lose your place.'],
  ['Yarn needle', 'Blunt tip, big eye. It hides the loose ends when you’re done.'],
  ['Scissors', 'Small and sharp, for clean yarn tails. Keep them away from children.'],
  ['Measuring tape', 'Retractable. Use it to check that your square is 10 cm across.'],
  ['Pattern card', 'A5, printed with the six steps of your first granny square.'],
];

const STEPS = [
  ['Make the ring', 'Chain 4, then join the ends with a slip stitch.'],
  ['Round 1', 'Work four groups of 3 double crochet into the ring, with 2 chains between groups. Join.'],
  ['Round 2', 'In each corner space, work 3 double crochet, 2 chains, 3 double crochet. Join.'],
  ['Round 3', 'Same corners as before, plus 3 double crochet in the gap on each side. Join.'],
  ['Fasten off', 'Cut the yarn, leave a 15 cm tail and pull it through the last loop.'],
  ['Weave in the ends', 'Thread the tail on the yarn needle, hide it in the stitches and trim.'],
];

// ---- item list ----
const note = $('#item-note');
let kit = null;
let selected = -1;
function select(i) {
  selected = i;
  $$('#items button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  note.classList.remove('in');
  void note.offsetWidth;
  note.textContent = i >= 0 ? ITEMS[i][1] : '';
  note.classList.toggle('in', i >= 0);
  if (i >= 0 && innerWidth <= 860) {
    const list = $('#items'), b = $$('#items button')[i];
    list.scrollTo({ left: b.parentElement.offsetLeft - (list.clientWidth - b.clientWidth) / 2, behavior: 'smooth' });
  }
  $('.bar').classList.toggle('solid', i >= 0 || scrollY > unbox.offsetHeight - 80);
  kit?.select(i);
}
ITEMS.forEach(([name], i) => {
  const li = document.createElement('li');
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = name;
  b.setAttribute('aria-pressed', 'false');
  b.onclick = () => select(i === selected ? -1 : i);
  li.append(b);
  $('#items').append(li);
});

// ---- unboxing: scroll position drives the 3D scene ----
const unbox = $('#unbox');
const scenes = $$('.scene');
function onScroll() {
  const p = Math.min(1, Math.max(0, scrollY / (unbox.offsetHeight - innerHeight)));
  const now = p < 0.16 ? 0 : p < 0.3 ? -1 : p < 0.56 ? 1 : p < 0.72 ? -1 : 2;
  scenes.forEach((s, i) => {
    s.classList.toggle('on', i === now);
    s.inert = i !== now;
  });
  if (now !== 2 && selected >= 0) select(-1);
  kit?.setProgress(p);
  $('.bar').classList.toggle('solid', selected >= 0 || scrollY > unbox.offsetHeight - 80);
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

Promise.all([import('./kit.js'), document.fonts.load('400 40px "Jost Variable"')])
  .then(([{ createKit }]) => {
    kit = createKit($('#kit'), { onPick: select, reduced });
    onScroll();
    $('#kit').classList.add('ready');
  })
  .catch((e) => {
    // without WebGL the text and item list still work
    console.warn('3D view unavailable', e);
    unbox.classList.add('no-3d');
  });

// ---- granny square grows with the steps ----
const square = drawSquare($('#square'));
STEPS.forEach(([title, text], i) => {
  const li = document.createElement('li');
  li.innerHTML = `<h3></h3><p></p>`;
  $('h3', li).textContent = title;
  $('p', li).textContent = text;
  li.dataset.i = i;
  $('#steps').append(li);
});
const steps = $$('#steps li');
const stepWatch = new IntersectionObserver(
  (es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const i = +e.target.dataset.i;
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    square.show(i);
  }),
  // on phones the square is pinned to the top half, so the active step sits lower
  { rootMargin: innerWidth <= 860 ? '-68% 0px -31% 0px' : '-50% 0px -49% 0px' },
);
steps.forEach((s) => stepWatch.observe(s));
square.show(0);

// ---- privacy ----
const dialog = $('#privacy');
$('#privacy-open').onclick = () => dialog.showModal();
dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
