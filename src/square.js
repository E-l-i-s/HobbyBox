// Draws a three-round granny square, one group per step, from real stitch topology:
// round n has n clusters of 3 double crochet on each side, with open corners.
const NS = 'http://www.w3.org/2000/svg';
const COLORS = ['#86a9cc', '#7a9ec3', '#86a9cc', '#7a9ec3'];

function el(name, attrs, parent) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent?.append(n);
  return n;
}

function strand(parent, d, width, color) {
  el('path', { d, stroke: '#5f84aa', 'stroke-width': width + 2.5 }, parent);
  el('path', { d, stroke: color, 'stroke-width': width }, parent);
  el('path', { d, stroke: '#b9d0e6', 'stroke-width': width * 0.42, 'stroke-dasharray': '1.5 6' }, parent);
}

export function drawSquare(host) {
  const svg = el('svg', { viewBox: '-250 -250 500 500', role: 'img', 'aria-label': 'Granny square growing round by round', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, host);
  const layers = [];

  const ring = el('g', { class: 'layer' }, svg);
  strand(ring, 'M0 -21A21 21 0 1 1 -.1 -21', 10, COLORS[0]);
  layers.push(ring);

  for (let r = 1; r <= 3; r++) {
    const g = el('g', { class: 'layer' }, svg);
    const inner = 32 + (r - 1) * 60, outer = inner + 50;
    const gap = r > 1 ? (inner * 1.5) / (r - 1) : 0;
    for (let side = 0; side < 4; side++) {
      const s = el('g', { transform: `rotate(${side * 90})` }, g);
      const half = outer * 0.8;
      // chain edge and the two chains around the corner
      strand(s, `M${-half} ${-outer - 3}Q0 ${-outer - 7} ${half} ${-outer - 3}`, 9, COLORS[r]);
      strand(s, `M${half} ${-outer - 3}Q${outer + 6} ${-outer - 6} ${outer + 3} ${-half}`, 9, COLORS[r]);
      for (let c = 0; c < r; c++) {
        const x = (c - (r - 1) / 2) * gap;
        const lean = x * 0.16; // corner groups tip outwards
        for (let k = -1; k <= 1; k++) {
          strand(s, `M${x + k * 7} ${-inner}Q${x + lean / 2 + k * 21} ${-(inner + outer) / 2} ${x + lean + k * 23} ${-outer + 2}`, 15, COLORS[r]);
          strand(s, `M${x + lean / 2 + k * 16 - 7} ${-(inner + outer) / 2 + 5}l14 -7`, 3.5, COLORS[r]);
        }
      }
    }
    layers.push(g);
  }

  const tails = [
    'M20 -10C90 -40 120 60 235 30',
    'M50 -86C120 -130 170 -60 242 -110',
    'M75 -146C140 -200 190 -120 244 -170',
    'M108 -206C160 -246 200 -170 246 -214',
    'M108 -206C126 -236 158 -226 172 -200',
  ].map((d) => {
    const g = el('g', { class: 'tail' }, svg);
    strand(g, d, 8, COLORS[0]);
    svg.prepend(g);
    return g;
  });

  return {
    show(step) {
      layers.forEach((l, i) => l.classList.toggle('in', i <= step));
      tails.forEach((t, i) => t.classList.toggle('in', i === step));
    },
  };
}
