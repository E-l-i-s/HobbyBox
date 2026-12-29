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

const STEPS = [
  ['Make the ring', 'Chain 4, then join the ends with a slip stitch.'],
  ['Round 1', 'Work four groups of 3 double crochet into the ring, with 2 chains between groups. Join.'],
  ['Round 2', 'In each corner space, work 3 double crochet, 2 chains, 3 double crochet. Join.'],
  ['Round 3', 'Same corners as before, plus 3 double crochet in the gap on each side. Join.'],
  ['Fasten off', 'Cut the yarn, leave a 15 cm tail and pull it through the last loop.'],
  ['Weave in the ends', 'Thread the tail on the yarn needle, hide it in the stitches and trim.'],
];

// ---- unboxing: scroll position drives the 3D scene ----
const unbox = $('#unbox');
const scenes = $$('.scene');
let kit = null;
function onScroll() {
  const p = Math.min(1, Math.max(0, scrollY / (unbox.offsetHeight - innerHeight)));
  const now = p < 0.16 ? 0 : p < 0.3 ? -1 : 1;
  scenes.forEach((s, i) => {
    s.classList.toggle('on', i === now);
    s.inert = i !== now;
  });
  // the buttons arrive once the box is fully open
  $('#open-actions').classList.toggle('in', p > 0.7);
  kit?.setProgress(p);
  $('.bar').classList.toggle('solid', scrollY > unbox.offsetHeight - 80);
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

Promise.all([import('./kit.js'), document.fonts.load('400 40px "Jost Variable"')])
  .then(([{ createKit }]) => {
    kit = createKit($('#kit'), { reduced });
    onScroll();
    $('#kit').classList.add('ready');
  })
  .catch((e) => {
    // without WebGL the text still works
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
