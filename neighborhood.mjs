// Draws the last twelve months as a small isometric neighborhood.
// A building is a week, a column of windows is a day, and the lit windows show how much happened on that day.
// The week in progress is still under construction.

const NAME = ["Lorenzo", "Borges"];
const ROLE = "Full-stack engineer";
const STACK = ["TypeScript, React, Next.js,", "Postgres and Rust"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const THEMES = {
  dark: {
    night: true, text: "#f0f6fc", muted: "#9aa4b2",
    walls: [["#46558a", "#303b63"], ["#5f4d80", "#43365c"], ["#35627f", "#25475e"], ["#6d5468", "#4d3b4a"], ["#40686a", "#2d4a4c"]],
    roofs: [["#b0604a", "#8d4938"], ["#5a6aa0", "#465380"], ["#4f8a72", "#3d6b59"], ["#8a5f98", "#6c4977"]],
    lit: "#ffd166", unlit: "#1b2342", door: "#141a30", trim: "#c9d3f0",
    grass: "#1f463f", sidewalk: "#2d3960", road: "#171f3a", line: "#4a5789", edges: ["#232e54", "#19213f"],
    leaves: ["#2a6656", "#3c8a70"], wood: "#5a4638", steel: "#ffb224", pole: "#8492c2", concrete: ["#5d6784", "#444d68"], glass: ["#26315c", "#1f284c"],
  },
  light: {
    night: false, text: "#1f2328", muted: "#59636e",
    walls: [["#f7cda6", "#dfae80"], ["#f3aca3", "#d98b81"], ["#aed2ee", "#88b3d6"], ["#f8e2a6", "#dfc57f"], ["#bfe0c4", "#97c3a0"]],
    roofs: [["#c9634a", "#a94d37"], ["#5f7196", "#4b5b7b"], ["#5f9470", "#4a785a"], ["#9070ab", "#75588e"]],
    lit: "#1d3461", unlit: "rgba(255,255,255,.62)", door: "#3b2f3c", trim: "#ffffff",
    grass: "#cbe3b3", sidewalk: "#e9ecef", road: "#c6cedb", line: "#ffffff", edges: ["#cdb894", "#b7a07b"],
    leaves: ["#5fa06a", "#83bf86"], wood: "#8a6a4d", steel: "#e08a00", pole: "#7d8899", concrete: ["#d4d9e0", "#b4bcc8"], glass: ["#33415f", "#2a3650"],
  },
};

const LAYOUTS = {
  wide: {
    width: 880, height: 604, lot: 35.9, origin: [8, 452], sign: [31, 16, 12.5],
    rows: (months) => [months.slice(9), months.slice(6, 9), months.slice(3, 6), months.slice(0, 3)],
    title: { x: 4, y: [70, 142], size: 80, spacing: -2.4, role: [7, 189, 22], stack: [7, 217, 17, 22] },
    legend: { y: 584, room: 112, commits: { x: 530, scale: 1.4, size: 16 }, contributions: { x: 508, scale: 1.3, size: 15 } },
    moon: [806, 70, 24], clouds: [[720, 96, 1.25], [424, 74, 0.85]],
    stars: [5, 260, (x, y) => x > 330 && y < 250 - (x - 330) * 0.3],
  },
  phone: {
    width: 358, height: 666, lot: 31.9, origin: [4, 408], sign: [34, 18, 14],
    rows: (months) => [[months[11]], [months[10]], [months[9]]],
    title: { x: 0, y: [56, 122], size: 74, spacing: -2.2, role: [2, 168, 23], stack: [2, 196, 18, 23] },
    legend: { y: 640, room: 125, commits: { x: 6, scale: 1.45, size: 16 }, contributions: { x: 0, scale: 1.25, size: 15 } },
    moon: [318, 66, 17], clouds: [[268, 262, 0.9]],
    stars: [9, 250, (x, y) => (x > 300 || y > 240) && x < 340],
  },
};

const DAY = 864e5;
const isoDate = (time) => new Date(time).toISOString().slice(0, 10);
const n = (value) => +value.toFixed(1);
const sum = (values) => values.reduce((a, b) => a + b, 0);

// The same text always gives the same numbers, so a tree does not move from one day to the next.
function random(text) {
  let a = 2166136261;
  for (const char of text) a = Math.imul(a ^ char.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- Calendar

export function lastTwelveMonths(days, today) {
  const now = Date.parse(today);
  const thisSunday = now - new Date(now).getUTCDay() * DAY;
  // A week belongs to the month of its Saturday. The week in progress belongs to the month of today,
  // or to the next month when this one already has five buildings.
  const lastSaturday = isoDate(thisSunday - DAY);
  const full = lastSaturday.slice(0, 7) === today.slice(0, 7) && Number(lastSaturday.slice(8)) > 28;
  const front = full ? isoDate(thisSunday + 6 * DAY) : today;
  const [year, month] = front.split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, i) => ({ key: isoDate(Date.UTC(year, month - 12 + i, 1)).slice(0, 7), weeks: [] }));
  for (let sunday = thisSunday; ; sunday -= 7 * DAY) {
    const current = sunday === thisSunday;
    const key = (current ? front : isoDate(sunday + 6 * DAY)).slice(0, 7);
    const home = months.find((m) => m.key === key);
    if (!home) return months;
    home.weeks.unshift({ start: isoDate(sunday), current, days: Array.from({ length: 7 }, (_, i) => days[isoDate(sunday + i * DAY)] ?? 0) });
  }
}

const finished = (months) => months.flatMap((m) => m.weeks).filter((w) => !w.current);

// How much one window is worth, so that the tallest building has eight floors at most.
function windowValue(months) {
  const busiest = Math.max(1, ...finished(months).flatMap((w) => w.days));
  return [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100].find((v) => busiest / v <= 8) ?? Math.ceil(busiest / 8);
}

// ---- Shapes

const projection = ([ox, oy], lot) => (x, y, z = 0) => [ox + (x + y) * lot, oy + ((y - x) * lot) / 2 - z];
const points = (list) => list.map(([x, y]) => `${n(x)} ${n(y)}`).join("L");
const face = (list, fill, extra = "") => `<path d="M${points(list)}z" fill="${fill}"${extra}/>`;
const text = (x, y, size, weight, fill, content, extra = "") => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}"${extra}>${content}</text>`;

const box = (P, [x0, x1], [y0, y1], [z0, z1], [top, front, side]) =>
  face([P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1)], side) +
  face([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], front) +
  face([P(x0, y0, z1), P(x0, y1, z1), P(x1, y1, z1), P(x1, y0, z1)], top);

function building(P, C, { x, y, width = 0.88, depth = 0.58, lot, scale = lot / 36, levels, wall, roof, blink }) {
  const floor = 8.6 * scale;
  const base = 6.5 * scale;
  const floors = Math.max(1, ...levels);
  const eaves = base + floors * floor + 2 * scale;
  const ridge = eaves + 13 * scale;
  const [x1, y1, xm] = [x + width, y + depth, x + width / 2];
  const [front, side] = C.walls[wall];
  const [roofLeft, roofRight] = C.roofs[roof];
  const gable = [P(x, y1, eaves), P(xm, y1, ridge), P(x1, y1, eaves)];

  let out =
    face([P(x1, y1, eaves), P(xm, y1, ridge), P(xm, y, ridge), P(x1, y, eaves)], roofRight) +
    face([P(x, y), P(x, y1), P(x, y1, eaves), P(x, y, eaves)], side) +
    face([P(x, y1, eaves), P(xm, y1, ridge), P(xm, y, ridge), P(x, y, eaves)], roofLeft) +
    face([P(x, y1), P(x1, y1), P(x1, y1, eaves), P(xm, y1, ridge), P(x, y1, eaves)], front) +
    `<path d="M${points(gable)}" fill="none" stroke="${C.trim}" stroke-width="${n(1.3 * scale)}" stroke-linejoin="round"/>`;

  const column = (width - 0.11) / 7;
  const pane = [column * 0.68 * lot, floor * 0.6];
  const window = (left, z) => {
    const [u, v] = P(left, y1, z);
    return `M${n(u)} ${n(v)}l${n(pane[0])} ${n(-pane[0] / 2)}v${n(-pane[1])}l${n(-pane[0])} ${n(pane[0] / 2)}z`;
  };
  const windows = { lit: "", unlit: "", blink: ["", "", ""] };
  levels.forEach((level, day) => {
    for (let f = 0; f < floors; f++) {
      const shape = window(x + 0.055 + column * (day + 0.16), base + f * floor + 1.2 * scale);
      windows[f < level ? "lit" : "unlit"] += shape;
      if (blink && f < level && blink() < 0.05) windows.blink[Math.floor(blink() * 3)] += shape;
    }
  });
  if (windows.unlit) out += `<path d="${windows.unlit}" fill="${C.unlit}"/>`;
  if (windows.lit) out += `<path d="${windows.lit}" fill="${C.lit}"/>`;
  windows.blink.forEach((d, i) => {
    if (d) out += `<path class="blink" style="animation-delay:${-i * 2.7}s;animation-duration:${8 + i * 3}s" d="${d}" fill="${C.unlit}"/>`;
  });

  const [u, v] = P(xm - 0.065, y1);
  const door = 0.13 * lot;
  return `${out}<path d="M${n(u)} ${n(v)}l${n(door)} ${n(-door / 2)}v${n(-base * 0.82)}l${n(-door)} ${n(door / 2)}z" fill="${C.door}"/>`;
}

// A week with nothing in it is a park.
function park(P, C, x, y, lot, rand) {
  const [x0, x1, y0, y1] = [x + 0.06, x + 0.94, y + 0.06, y + 0.96];
  const trees = [[0.72, 0.28], [0.34, 0.36], [0.62, 0.62], [0.26, 0.74]].filter(() => rand() < 0.75);
  return face([P(x0, y0), P(x0, y1), P(x1, y1), P(x1, y0)], C.grass) + trees.map(([a, b]) => {
    const [u, v] = P(x + a, y + b);
    const r = lot * (0.13 + rand() * 0.07);
    return `<path d="M${n(u)} ${n(v)}v${n(-r * 1.3)}" stroke="${C.wood}" stroke-width="${n(r * 0.32)}"/><circle cx="${n(u)}" cy="${n(v - r * 1.9)}" r="${n(r)}" fill="${C.leaves[0]}"/><circle cx="${n(u - r * 0.26)}" cy="${n(v - r * 2.15)}" r="${n(r * 0.6)}" fill="${C.leaves[1]}"/>`;
  }).join("");
}

function construction(P, C, x, y, lot) {
  const k = lot / 36;
  const [x0, x1, y0, y1] = [x + 0.1, x + 0.9, y + 0.14, y + 0.7];
  const corners = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const pillars = corners.map(([a, b]) => { const [u, v] = P(a, b, 9 * k); return `M${n(u)} ${n(v)}v${n(-25 * k)}`; }).join("");
  const beams = [21 * k, 34 * k].map((z) => `M${points(corners.map(([a, b]) => P(a, b, z)))}z`).join("");
  const [u, v] = P(x1 + 0.02, y0 + 0.1);
  const top = v - 92 * k;
  const braces = Array.from({ length: 11 }, (_, i) => `M${n(u - 2.4 * k)} ${n(v - i * 8 * k)}l${n(4.8 * k)} ${n(-8 * k)}`).join("");
  const mast = `M${n(u - 2.4 * k)} ${n(v)}V${n(top)}M${n(u + 2.4 * k)} ${n(v)}V${n(top)}${braces}`;
  const [tip, back] = [`${n(u)} ${n(top - 13 * k)}`, `${n(u + 22 * k)} ${n(top - 11 * k)}`];
  const jib = `M${back}L${n(u - 58 * k)} ${n(top + 29 * k)}M${tip}V${n(top)}M${tip}L${n(u - 34 * k)} ${n(top + 17 * k)}M${tip}L${back}`;
  const [hx, hy] = [u - 44 * k, top + 22 * k];
  return (
    face([P(x + 0.04, y + 0.06), P(x + 0.04, y + 0.98), P(x + 0.96, y + 0.98), P(x + 0.96, y + 0.06)], C.wood, ' fill-opacity=".55"') +
    box(P, [x0, x1], [y0, y1], [0, 9 * k], [C.concrete[0], C.concrete[0], C.concrete[1]]) +
    `<path d="${pillars}${beams}" fill="none" stroke="${C.concrete[0]}" stroke-width="${n(1.6 * k)}"/>` +
    `<path d="${mast}" fill="none" stroke="${C.steel}" stroke-width="${n(1.3 * k)}"/>` +
    `<path d="${jib}" fill="none" stroke="${C.steel}" stroke-width="${n(2 * k)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="${n(u + 15 * k)}" y="${n(top - 9 * k)}" width="${n(8 * k)}" height="${n(8 * k)}" fill="${C.concrete[1]}"/>` +
    `<g class="hook"><path d="M${n(hx)} ${n(hy)}v${n(14 * k)}" stroke="${C.muted}"/><rect x="${n(hx - 5 * k)}" y="${n(hy + 14 * k)}" width="${n(10 * k)}" height="${n(5 * k)}" fill="${C.roofs[3][0]}"/></g>`
  );
}

function streetSign(P, C, x, y, lot, [width, height, size], label) {
  const [u, v] = P(x, y);
  const top = v - lot * 1.34;
  return `<path d="M${n(u)} ${n(v)}V${n(top)}" stroke="${C.pole}" stroke-width="1.6"/><rect x="${n(u - width)}" y="${n(top)}" width="${width}" height="${height}" rx="2" fill="#2563eb"/>${text(u - width / 2, top + height * 0.76, size, 700, "#ffffff", label, ' text-anchor="middle"')}`;
}

function streetLamp(P, C, x, y, lot) {
  const [u, v] = P(x, y);
  const bulb = v - lot * 0.5;
  const light = C.night ? `<ellipse cx="${n(u)}" cy="${n(v)}" rx="${n(lot * 0.62)}" ry="${n(lot * 0.31)}" fill="url(#glow)"/><circle cx="${n(u)}" cy="${n(bulb)}" r="${n(lot * 0.4)}" fill="url(#glow)"/>` : "";
  return `${light}<path d="M${n(u)} ${n(v)}V${n(bulb)}" stroke="${C.pole}" stroke-width="1.2"/><circle cx="${n(u)}" cy="${n(bulb)}" r="2" ${C.night ? 'fill="#fff0c4"' : `fill="#ffffff" stroke="${C.pole}" stroke-width=".8"`}/>`;
}

const CARS = [["#ff7a59", "#e4573a", "#c44429"], ["#4cc2ff", "#2a9fe0", "#1b7fb8"], ["#ffd34d", "#e9b51f", "#c4950f"], ["#f4f6fb", "#cfd6e4", "#aab4c8"]];

function car(P, C, y, lot, street) {
  const k = lot / 36;
  const forward = street % 2 === 0;
  const lane = y + 0.66 * (forward ? 0.72 : 0.22) - 0.09;
  const colors = CARS[street % 4];
  const [u, v] = P(forward ? 0.56 : 0.12, lane + 0.1, 3.4 * k);
  const side = forward ? 1 : -1;
  const headlight = C.night ? `<circle cx="${n(u + 5 * k * side)}" cy="${n(v - 2.5 * k * side)}" r="${n(11 * k)}" fill="url(#glow)"/>` : "";
  const body = box(P, [0.12, 0.56], [lane, lane + 0.2], [1.4 * k, 5.4 * k], colors) + box(P, [0.22, 0.46], [lane + 0.02, lane + 0.18], [5.4 * k, 9 * k], [colors[0], ...C.glass]);
  return `<g class="car" style="animation-duration:${17 + street * 5}s;animation-delay:${-4 - street * 6}s;animation-direction:${forward ? "normal" : "reverse"}">${headlight}${body}</g>`;
}

// ---- Scene

const EDGE = 0.3; // sidewalk around the slab
const CROSSING = 0.62;
const DEPTH = 1.02; // depth of a block
const STREET = 0.66;
const WALL_ORDER = [0, 3, 1, 4, 2, 0, 1, 3, 2, 4, 1, 0, 4, 3, 2]; // no two neighbors alike

function city(C, layout, months, value) {
  const { lot } = layout;
  const P = projection(layout.origin, lot);
  const rows = layout.rows(months);
  const X = EDGE * 2 + rows[0].length * 5 + (rows[0].length - 1) * CROSSING;
  const Y = EDGE + rows.length * (DEPTH + STREET);
  let ground =
    face([P(0, 0), P(0, Y), P(0, Y, -15), P(0, 0, -15)], C.edges[0]) +
    face([P(0, Y), P(X, Y), P(X, Y, -15), P(0, Y, -15)], C.edges[1]) +
    face([P(0, 0), P(0, Y), P(X, Y), P(X, 0)], C.road);
  let blocks = "";

  // Rows go from the back to the front, and lots from right to left, so what is nearer covers what is behind.
  rows.forEach((row, r) => {
    const y = EDGE + r * (DEPTH + STREET);
    const curb = y + DEPTH;
    const middle = curb + STREET / 2;
    ground += `<path d="M${points([P(0.15, middle), P(X - 0.15, middle)])}" stroke="${C.line}" stroke-dasharray="5 6"/>`;
    const lots = [];
    const street = [];
    row.forEach(({ key, weeks }, b) => {
      const left = EDGE + b * (5 + CROSSING);
      const month = Number(key.slice(5)) - 1;
      ground += face([P(left, y), P(left, curb), P(left + 5, curb), P(left + 5, y)], C.sidewalk);
      for (let i = 0; i < 5; i++) {
        const week = weeks[i];
        const x = left + i;
        const rand = random(week?.start ?? `${key} ${i}`);
        if (week?.current) lots.unshift(construction(P, C, x, y, lot));
        else if (!week || !sum(week.days)) lots.unshift(park(P, C, x, y, lot, rand));
        else lots.unshift(building(P, C, {
          x: x + 0.06, y: y + 0.12, lot, levels: week.days.map((d) => Math.ceil(d / value)),
          wall: WALL_ORDER[Math.round(Date.parse(week.start) / DAY / 7) % WALL_ORDER.length], roof: month % 4, blink: C.night && rand,
        }));
      }
      street.push(streetSign(P, C, left - 0.03, curb - 0.16, lot, layout.sign, MONTHS[month]) + streetLamp(P, C, left + 4.97, curb - 0.04, lot));
    });
    blocks += lots.join("") + street.join("") + car(P, C, curb, lot, r);
  });

  const drive = [(X - 0.7) * lot, ((0.7 - X) * lot) / 2];
  const css =
    `.car{animation:drive 20s linear infinite;transform:translate(${n(drive[0] * 0.4)}px,${n(drive[1] * 0.4)}px)}` +
    `@keyframes drive{0%{transform:translate(0,0);opacity:0}4%,96%{opacity:1}100%{transform:translate(${n(drive[0])}px,${n(drive[1])}px);opacity:0}}` +
    `.hook{animation:hook 7s ease-in-out infinite alternate}@keyframes hook{to{transform:translateY(${n(lot * 0.75)}px)}}` +
    (C.night
      ? ".blink{fill-opacity:0;animation:blink 9s steps(1) infinite}@keyframes blink{38%{fill-opacity:1}71%{fill-opacity:0}}"
      : ".cloud{animation:cloud 34s ease-in-out infinite alternate}@keyframes cloud{from{transform:translateX(-14px)}to{transform:translateX(26px)}}") +
    "@media (prefers-reduced-motion:reduce){.car,.hook,.blink,.cloud{animation:none}}";
  return { svg: ground + blocks, css };
}

function sky(C, { width, moon, clouds, stars }) {
  if (!C.night) {
    return clouds.map(([x, y, k], i) => {
      const puff = (r, dx, dy) => `a${n(r * k)} ${n(r * k)} 0 0 1 ${n(dx * k)} ${n(dy * k)}`;
      return `<path class="cloud" style="animation-delay:${-i * 13}s" d="M${x} ${y}${puff(11, 3, -21)}${puff(17, 32, -7)}${puff(13, 22, 6)}${puff(11, 4, 22)}z" fill="#e3edf7"/>`;
    }).join("");
  }
  const [seed, height, visible] = stars;
  const rand = random(`stars ${seed}`);
  const list = Array.from({ length: 46 }, () => ({ x: rand() * width, y: rand() * height, r: 0.6 + rand() * 0.8, o: 0.35 + rand() * 0.5 })).filter(({ x, y }) => visible(x, y));
  const [x, y, r] = moon;
  return `${list.map((s) => `<circle cx="${n(s.x)}" cy="${n(s.y)}" r="${n(s.r)}" fill="#c9d6ff" fill-opacity="${n(s.o)}"/>`).join("")}<path d="M${x} ${y - r}a${r} ${r} 0 1 0 ${r} ${n(r * 1.25)}a${n(r * 0.86)} ${n(r * 0.86)} 0 0 1 ${-r} ${n(-r * 1.25)}z" fill="#ffe9b8"/>`;
}

function title(C, { title: t }) {
  const [rx, ry, rs] = t.role;
  const [sx, sy, ss, line] = t.stack;
  return (
    NAME.map((word, i) => text(t.x, t.y[i], t.size, 800, C.text, word, ` letter-spacing="${t.spacing}"`)).join("") +
    text(rx, ry, rs, 700, C.text, ROLE) +
    STACK.map((row, i) => text(sx, sy + i * line, ss, 400, C.muted, row)).join("")
  );
}

// The busiest week, drawn larger, explains how to read the others.
function legend(C, { legend: { y, room, ...presets } }, months, value, unit) {
  const week = finished(months).reduce((best, w) => (sum(w.days) >= sum(best.days) ? w : best));
  const levels = week.days.map((d) => Math.ceil(d / value));
  const { x, size, scale: largest } = presets[unit];
  const scale = Math.min(largest, room / (21.5 + 8.6 * Math.max(...levels)));
  const lot = 36 * scale;
  const terms = x + 1.46 * lot + 16;
  const meanings = terms + size * (C.night ? 6 : 7.35);
  const line = size * 1.7;
  const first = y - line * 2.7;
  const day = (offset) => { const [, m, d] = isoDate(Date.parse(week.start) + offset * DAY).split("-"); return [MONTHS[m - 1], Number(d)]; };
  const [from, to] = [day(0), day(6)];
  const range = `${from.join(" ")} to ${from[0] === to[0] ? to[1] : to.join(" ")}`;
  const rows = [["Building", "one week"], ["Column", "one day"], [C.night ? "Lit window" : "Open window", `up to ${value} ${unit}`]];
  return (
    building(projection([x, y], lot), C, { x: 0, y: 0, lot, scale, levels, wall: 0, roof: 0 }) +
    rows.map(([term, meaning], i) => text(terms, first + i * line, size, 700, C.text, term) + text(meanings, first + i * line, size, 400, C.muted, meaning)).join("") +
    text(terms, first + 3 * line, size, 400, C.muted, `${range}: ${sum(week.days).toLocaleString("en-US")} ${unit}`)
  );
}

// ---- Files

const document = (width, height, viewBox, label, font, css, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}" role="img" aria-label="${label}">` +
  `<style>@font-face{font-family:Bricolage;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:400 800}text{font-family:Bricolage,"Trebuchet MS",sans-serif}${css}</style>` +
  `<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".62"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>${body}</svg>\n`;

// `days` maps a date to a count, `unit` is the plural name of what was counted, `font` is a woff2 file in base64.
export function neighborhood({ days, today, unit, font }) {
  const months = lastTwelveMonths(days, today);
  const value = windowValue(months);
  const label = `${NAME.join(" ")}, ${ROLE.toLowerCase()}. An isometric neighborhood of the last twelve months, where each building is a week, each column of windows is a day, and the lit windows show the ${unit} of that day.`;
  const files = {};
  for (const [theme, C] of Object.entries(THEMES)) {
    for (const [name, layout] of Object.entries(LAYOUTS)) {
      const scene = city(C, layout, months, value);
      files[`${name}-${theme}.svg`] = document(layout.width, layout.height, `0 0 ${layout.width} ${layout.height}`, label, font, scene.css, sky(C, layout) + scene.svg + title(C, layout) + legend(C, layout, months, value, unit));
    }
    const house = building(projection([4, 78], 36), C, { x: 0, y: 0, width: 1.05, depth: 0.95, lot: 36, scale: 1.05, levels: [2, 2, 2, 2, 2, 2, 2], wall: 3, roof: 0 });
    const words = text(92, 60, 23, 700, C.text, "OpenSub") + text(92, 83, 16, 400, C.muted, "ChatGPT inside Cursor,") + text(92, 103, 16, 400, C.muted, "written in Rust");
    files[`opensub-${theme}.svg`] = document(283, 106, "0 6 283 106", "OpenSub. ChatGPT inside Cursor, written in Rust.", font, "", house + words);
  }
  return files;
}
