import '@fontsource-variable/jost/wght.css';
import './style.css';
import './demo.css';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);

const ITEMS = [
  ['Crochet hook', '5.0 mm, a comfortable size for learning. It does all the work.'],
  ['Yarn', '100 g, worsted weight. Thick enough that you can see every stitch.'],
  ['Stitch markers', 'Four of them. Clip one on the first stitch of a round so you never lose your place.'],
  ['Yarn needle', 'Blunt tip, big eye. It hides the loose ends when you’re done.'],
  ['Scissors', 'Small and sharp, for clean yarn tails. Keep them away from children.'],
  ['Measuring tape', 'Retractable. Use it to check that your square is 10 cm across.'],
  ['Pattern card', 'A5, printed with the six steps of your first granny square.'],
];

const note = $('#item-note');
const list = $('#items');
let kit = null;
let selected = -1;

const buttons = ITEMS.map(([name], i) => {
  const li = document.createElement('li');
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = name;
  b.setAttribute('aria-pressed', 'false');
  b.onclick = () => select(i === selected ? -1 : i);
  li.append(b);
  list.append(li);
  return b;
});

function select(i) {
  selected = i;
  buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  note.classList.remove('in');
  void note.offsetWidth;
  note.textContent = i >= 0 ? ITEMS[i][1] : '';
  note.classList.toggle('in', i >= 0);
  if (i >= 0 && innerWidth <= 860) {
    const b = buttons[i];
    list.scrollTo({ left: b.parentElement.offsetLeft - (list.clientWidth - b.clientWidth) / 2, behavior: 'smooth' });
  }
  kit?.select(i);
}

Promise.all([import('./kit.js'), document.fonts.load('400 40px "Jost Variable"')])
  .then(([{ createKit }]) => {
    kit = createKit($('#kit'), { onPick: select, reduced, pace: 0.035, drop: 0.08 });
    if (reduced) kit.setProgress(1);
    else setTimeout(() => kit.setProgress(1), 500); // arrive closed, then open
    if (selected >= 0) kit.select(selected);
    $('#kit').classList.add('ready');
  })
  .catch((e) => {
    // without WebGL the item list still works
    console.warn('3D view unavailable', e);
    $('#stage').classList.add('no-3d');
  });
