const defs = `
<defs>
  <linearGradient id="glass" x2=".2" y2="1">
    <stop stop-color="#fff"/><stop offset=".24" stop-color="#adffff"/><stop offset=".52" stop-color="#2dd9fe"/><stop offset="1" stop-color="#1a5794"/>
  </linearGradient>
  <linearGradient id="metal" x2=".25" y2="1">
    <stop stop-color="#516885"/><stop offset="1" stop-color="#172741"/>
  </linearGradient>
  <linearGradient id="crystal" x1=".3" y1="0" x2=".65" y2="1">
    <stop stop-color="#fff"/><stop offset=".34" stop-color="#e8b8ff"/><stop offset="1" stop-color="#7c21ed"/>
  </linearGradient>
  <radialGradient id="light">
    <stop stop-color="#fff"/><stop offset=".21" stop-color="#ffffb9"/><stop offset=".8" stop-color="#ffad16"/><stop offset="1" stop-color="#ff7113"/>
  </radialGradient>
  <radialGradient id="wash">
    <stop stop-color="#ffab25" stop-opacity=".55"/><stop offset="1" stop-color="#ff751f" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="stone" x2="0" y2="1">
    <stop stop-color="#354c6c"/><stop offset="1" stop-color="#1a2942"/>
  </linearGradient>
  <path id="glint" d="M0 -14Q1 -1 10 0Q1 1 0 14Q-1 1 -10 0Q-1 -1 0 -14Z" fill="white"/>
</defs>`;

export const objects = {
  mirror: `<circle r="24" fill="#0a1328" stroke="#496888" stroke-width="2"/>
    <circle r="19" stroke="#2e5381" fill="#173055" stroke-width="3" stroke-dasharray="23 7"/>
    <circle r="10" fill="#0d1b35" stroke="#5fa9dc" stroke-width="2"/>
    <rect x="-41" y="-6" width="82" height="17" rx="6" fill="#060e21"/>
    <rect x="-40" y="-8" width="80" height="16" rx="5" fill="url(#metal)" stroke="#729fc3"/>
    <rect class="shine" x="-35" y="-6" width="70" height="12" rx="3" fill="url(#glass)" stroke="#a5f6ff"/>
    <path d="M-16 5L-10 -5H-4L-10 5ZM-5 5L1 -5H4L-2 5Z" fill="#edffff" opacity=".65"/>
    <path d="M-38 -3V4M38 -3V4" stroke="#ecffff" stroke-width="2"/>`,
  '#': `<path d="M-36 -27L-27 -36H27L36 -27V30L27 39H-27L-36 30Z" fill="#040c20" stroke="#344861"/>
    <path d="M-36 -27L-27 -36H27L36 -27V25L27 34H-27L-36 25Z" fill="url(#stone)" stroke="#40567a"/>
    <path d="M-32 -24L-24 -32H24L32 -24" stroke="#6781a2" fill="none" opacity=".62"/>
    <path transform="rotate(38)" stroke="#14223d" stroke-width="6" d="M-12 -12V16M0 -18V18M12 -16V12"/>`,
  '*': `<g class="gem">
    <circle r="37" stroke="#bc8bff" stroke-opacity=".5" fill="#361a6e" fill-opacity=".5" stroke-width="2" stroke-dasharray="46 12"/>
    <g class="jewel">
      <path d="M-30 -5L-17 -20H17L30 -5L0 26Z" fill="url(#crystal)" stroke="#eed2ff" stroke-width="2"/>
      <path d="M-30 -5H-12L0 26Z" fill="#9141fa"/>
      <path d="M30 -5H12L0 26Z" fill="#c989ff"/>
      <path d="M-17 -20L-12 -5L0 -20L12 -5L17 -20" fill="#fff" opacity=".72"/>
      <path d="M-30 -5H30M0 26L-12 -5L0 -20L12 -5L0 26" fill="none" stroke="#ffdfff" stroke-width="1.4"/>
      <use href="#glint" x="16" y="-16"/>
    </g></g>`,
  source: `<circle r="65" fill="url(#wash)"/>
    <circle r="29" fill="#301805" stroke="#ffb82e" stroke-width="3" stroke-dasharray="22 8"/>
    <circle r="24" fill="#ffb62f" fill-opacity=".55"/>
    <circle r="19" fill="url(#light)" stroke="#fff7c0" stroke-width="2"/>
    <circle r="10" fill="#fff"/>
    <path d="M-6 -40H6L0 -34Z M-6 40H6L0 34Z M-40 6V-6L-34 0Z" fill="#fcb037"/>`,
  '+': `<g class="split">
    <path d="M0 -33L33 0L0 33L-33 0Z" fill="#11494b" stroke="#6effbc" stroke-width="2"/>
    <path d="M0 -23V23M-23 0H23M-5 -17L0 -23L5 -17M-5 17L0 23L5 17M17 -5L23 0L17 5M-17 -5L-23 0L-17 5" fill="none" stroke="#85ffcd" stroke-width="3"/>
    <circle r="6" fill="#ebfff8"/></g>`,
  '@': `<g class="gate">
    <circle r="31" stroke="#ff72bb" stroke-width="4" stroke-dasharray="75 22" fill="#460f3b"/>
    <circle r="23" stroke="#ff9dda" stroke-width="2" stroke-dasharray="14 4" fill="#2e0735"/>
    <circle r="16" stroke="#ffa5df" stroke-width="2" fill="#10071d"/>
    <circle cx="25" r="4" fill="white"/></g>`,
};

export function miniature(key) {
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true">${objects[key]}</svg>`;
}
export function mount(board, root, turn) {
  const { size, cells, dir, source, bits } = board;
  const n = size * 100;
  let lines = '',
    items = '';
  for (let i = 1; i < size; i++) {
    lines += `<path d="M${i * 100} 0v${n} M0 ${i * 100}h${n}" stroke="#354d74" opacity=".62" stroke-width="1"/>`;
    for (let j = 1; j < size; j++)
      lines += `<circle cx="${100 * i}" cy="${100 * j}" r="1.9" fill="#506e94"/>`;
  }
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === '.') continue;
    const body = bits[i] ? objects.mirror : i === source ? objects.source : objects[cells[i]];
    const transform = i === source ? `rotate(${dir * 90})` : '';
    items += `<g transform="translate(${(i % size) * 100 + 50},${Math.floor(i / size) * 100 + 50}) ${transform}"><g id="piece${i}">${body}</g></g>`;
  }
  root.innerHTML = `<svg viewBox="0 0 ${n} ${n}" aria-hidden="true">${defs}${lines}<g id="beam"></g>${items}<g id="flares"></g></svg>`;
  root.style.setProperty('--size', size);
  for (const i of board.mirrors) {
    const btn = document.createElement('button');
    btn.className = 'mirror';
    btn.id = 'button' + i;
    btn.style.left = ((i % size) * 100) / size + '%';
    btn.style.top = (Math.floor(i / size) * 100) / size + '%';
    btn.onclick = () => turn(i);
    root.append(btn);
  }
}

export function paint(board, mask, { paths, active, lit }) {
  const { size, cells, bits } = board;
  for (const i of board.mirrors) {
    const slash = (cells[i] === '/') !== Boolean(mask & bits[i]);
    const item = document.getElementById('piece' + i);
    item.style.transform = slash ? 'rotate(-45deg)' : 'rotate(45deg)';
    item.classList.toggle('active', active.has(i));
    const text = `第${Math.floor(i / size) + 1}行第${(i % size) + 1}列，${slash ? '右斜' : '左斜'}镜，点击旋转`;
    document.getElementById('button' + i).setAttribute('aria-label', text);
  }
  for (const i of board.gems) document.getElementById('piece' + i).classList.toggle('lit', lit.has(i));
  const d = paths
    .filter((a) => a.length > 1)
    .map((path) => 'M' + path.map(([x, y]) => [x * 100 + 50, y * 100 + 50].join(' ')).join('L'))
    .join(' ');
  document.getElementById('beam').innerHTML = `
    <path d="${d}" stroke="#ff7b00" stroke-width="20" opacity=".52" style="filter:blur(8px)"/>
    <path d="${d}" stroke="#ffac19" stroke-width="9" opacity=".83" style="filter:blur(2px)"/>
    <path d="${d}" stroke="#ffd645" stroke-width="6"/>
    <path d="${d}" stroke="#fffbea" stroke-width="3"/>
    <path class="spark" d="${d}" stroke="#fff" stroke-width="4" stroke-dasharray="6 100"/>`;
  document.getElementById('flares').innerHTML = paths
    .flatMap((path) =>
      path.slice(1).map(([x, y]) => {
        if (Number.isInteger(x) && Number.isInteger(y) && !bits[y * size + x]) return '';
        return `<g transform="translate(${x * 100 + 50} ${y * 100 + 50})"><circle r="23" fill="url(#wash)"/><use href="#glint"/></g>`;
      }),
    )
    .join('');
}
