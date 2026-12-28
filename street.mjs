// Draws the technologies as a street, where every shop plays with its name.
// Inside a piece the ground is at 0 and up is negative, so a roof at -150 is 150 high.
import { ICONS } from "./icons.mjs";
import { THEMES, cloud, document, face, n, random, text } from "./neighborhood.mjs";

const LABEL = "Technologies as a street of shops: TypeScript, React, Tailwind CSS, Next.js, Node.js, Postgres, Rust, Java, Spring, Playwright and Docker.";

const [CORAL, YELLOW, GREEN, BLUE, PURPLE, PAPER, NAVY] = ["#ff7a59", "#ffd34d", "#4cc97a", "#4cc2ff", "#b48ce0", "#f4f6fb", "#1b2342"];
const [LIT, DARK, TIRE, HUB] = ["#ffd166", "#0f1428", "#0b0f1e", "#aab4c8"];
const HAIR = ["#3a2a20", "#a8481f", "#7a4a2a"];

const PAINT = {
  dark: {
    sidewalk: "#2d3960", curb: "#46548a", road: "#171f3a", lane: "#4a5789", edge: "#111830", far: "#151c33", farLit: "#3a3f55",
    frame: "#141a30", cornice: "#c9d3f0", trim: "#c9d3f0", pole: "#8492c2", shelf: "#8a6a35", glass: ["#ffe9b0", "#ffc860"], unlit: "#26315c",
    skin: "#f0c7a4", clothes: ["#ffb48f", "#8fd0ff", "#c5e08f"],
    typescript: ["#35519a", "#2a4180", "#9ccbff"], react: ["#3b4776", "#5267a8", "#6fe0ff", "#16203f", "#6f84c4"], tailwind: ["#0b1f33", "#38bdf8"],
    node: ["#4a5a63", "#3c873a", "#ffffff"], postgres: ["#a3aed2", "#7a87b5", "#1b2342"], spring: ["#12301a", "#9be564"],
    rust: ["#5f4b50", "#b9542e", "#fff1e0", "#f3ece6"], playwright: ["#c4384a", "#8d2535", "#fff3d6", "#3a1420"],
    java: ["#74452e", "#ffb37d", "#c4572b"], next: ["#0b0e18", "#26315c"], docker: ["#eef4fb", "#c9d6e6", "#0b63b0", "#2496ed"],
  },
  light: {
    sidewalk: "#e4e8ee", curb: "#c3cbd7", road: "#c6cedb", lane: "#ffffff", edge: "#b7a07b", far: "#eef2f7", farLit: "#dfe6ef",
    frame: "#ffffff", cornice: "#b4c2d6", trim: "#ffffff", pole: "#7d8899", shelf: "#6f8aa0", glass: ["#d6eefb", "#a9d6ef"], unlit: "#d8e6f2",
    skin: "#d9a27c", clothes: ["#e0633f", "#2f7fc4", "#5f9470"],
    typescript: ["#9cc1ef", "#7fabe2", "#174f9f"], react: ["#dde6f3", "#8fabd6", "#0b7f9f", "#22304d", "#8fabd6"], tailwind: ["#f6fbff", "#075985"],
    node: ["#eceee4", "#3c873a", "#ffffff"], postgres: ["#f1ebdd", "#d5ccb8", "#2f4d70"], spring: ["#f8fcf1", "#2f6b18"],
    rust: ["#dcc4b0", "#b7501f", "#fff4e6", "#1c1917"], playwright: ["#d5434a", "#9c2f36", "#fff8e6", "#5a1f2b"],
    java: ["#f2dcc0", "#8a3f1d", "#c4572b"], next: ["#171b24", "#7ea6c0"], docker: ["#ffffff", "#d5dfea", "#0b63b0", "#2496ed"],
  },
};

// A row is a stretch of the street, and `y` is where its shops touch the ground. The phone has three rows.
const LAYOUTS = {
  wide: {
    width: 904, height: 302, kite: 0,
    rows: [{
      y: 230, road: 54, sky: [4, 110], far: "wide 11", clouds: [[186, 50, 0.95], [500, 46, 1.1], [716, 42, 0.9]],
      shops: [["TypeScript", 8], ["React", 172], ["Next.js", 339], ["Node.js", 460], ["Postgres", 552], ["Rust", 671], ["Java", 766]],
      sidewalk: [["bush", 334], ["bush", 456]],
      people: [[150, 0, "walk"], [488, 1, "back"], [768, 2, "back"]],
      traffic: [["truck", 226, 45], ["bus", 530, 45]],
      cars: [[CORAL, "#c44429", 19], [YELLOW, "#c4950f", 31]],
    }],
  },
  phone: {
    width: 358, height: 742, kite: 26,
    rows: [{
      y: 200, road: 16, sky: [2, 90], far: "phone 5", clouds: [[196, 46, 0.8]],
      shops: [["TypeScript", 12], ["React", 184]], sidewalk: [["bush", 9.5]], people: [[54, 0, "walk"]],
    }, {
      y: 436, road: 16, sky: [256, 334], far: "phone 6", clouds: [[238, 294, 0.75]],
      shops: [["Next.js", 18], ["Node.js", 148], ["Rust", 248]], sidewalk: [["bush", 138], ["bush", 345]], people: [[150, 1, "back"]],
    }, {
      y: 632, road: 84, sky: [488, 554], far: "phone 7", clouds: [[84, 514, 0.8]],
      shops: [["Postgres", 26], ["Java", 170]], sidewalk: [["tree", 154], ["tree", 330]], people: [[172, 2, "back"]],
      traffic: [["truck", 178, 52], ["bus", 6, 97]],
      cars: [[YELLOW, "#c4950f", 24]],
    }],
  },
};

// ---- Shapes

const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}"${extra}/>`;
const line = (d, stroke, width, extra = "") => path(d, "none", ` stroke="${stroke}" stroke-width="${width}"${extra}`);
const circle = (x, y, r, fill, extra = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${extra}/>`;
const rect = (x, y, width, height, fill, radius = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" fill="${fill}"${radius ? ` rx="${radius}"` : ""}/>`;
const label = (x, y, size, fill, content, extra = "") => text(x, y, size, 800, fill, content, ` text-anchor="middle"${extra}`);
const at = (x, y, piece) => `<g transform="translate(${n(x)} ${n(y)})">${piece}</g>`;
const ROUND = ' stroke-linecap="round"';

// What several pieces share, in the colors of one theme.
function tools(theme, kite) {
  const { night, leaves, wood } = THEMES[theme];
  const K = PAINT[theme];
  // A sign is a neon light at night and plain letters by day.
  const neon = (x, y, size, name, color) => {
    if (!night) return label(x, y, size, color, name);
    const halo = [[0.5, 0.05], [0.38, 0.07], [0.27, 0.1], [0.17, 0.14], [0.09, 0.3]].map(([width, opacity]) =>
      label(x, y, size, "none", name, ` stroke="${color}" stroke-width="${n(size * width)}" stroke-opacity="${opacity}" stroke-linejoin="round"`));
    return halo.join("") + label(x, y, size, "#ffffff", name);
  };
  const glass = (x, y, w, h) =>
    rect(x, y, w, h, "url(#glass)") +
    (night ? "" : face([[x + w * 0.12, y + h], [x + w * 0.42, y], [x + w * 0.58, y], [x + w * 0.28, y + h]], "#ffffff", ' fill-opacity=".45"'));
  const pane = (x, y, w, h, lit = true) =>
    rect(x - 1.5, y - 1.5, w + 3, h + 3, K.frame) + rect(x, y, w, h, !lit ? K.unlit : night ? LIT : "#bfe0f2") + rect(x - 3, y + h + 1.5, w + 6, 2.5, K.trim);
  const door = (x, w, h, color) =>
    rect(x - 2, -h - 2, w + 4, h + 2, K.frame) + rect(x, -h, w, h, color) + rect(x + 4, -h + 5, w - 8, h * 0.5, night ? LIT : "#d6eefb") + circle(x + w - 5, -h * 0.36, 1.4, K.trim);
  // The light of a shop on the sidewalk, and the light of a car on the road.
  const spill = (x, w) => (night ? face([[x, 0], [x + w, 0], [x + w + 9, 14], [x - 9, 14]], "url(#spill)") : "");
  const headlight = (x, y, rx, ry) => (night ? `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#glow)"/>` : "");
  // A logo, by its center. Logos without a color of their own take `fill`.
  const icon = (name, x, y, size, fill = "#000000") => `<g transform="translate(${n(x - size / 2)} ${n(y - size / 2)}) scale(${(size / 128).toFixed(3)})" fill="${fill}">${ICONS[name]}</g>`;
  return { K, night, leaves, wood, kite, icon, neon, glass, pane, door, spill, headlight };
}

// ---- Shops

const SHOPS = {
  // A print shop, and its windows say what happens to the types.
  TypeScript({ K, night, icon, neon, glass, door, spill }) {
    const [wall, dark, sign] = K.typescript;
    const window = (letter, x, y) =>
      rect(x - 1.5, y - 1.5, 26, 28, K.frame) + rect(x, y, 23, 25, night ? LIT : "#ffffff") + rect(x - 3, y + 26.5, 29, 2.5, K.trim) +
      label(x + 11.5, y + 19.6, 20, night ? NAVY : sign, letter);
    const type = (letter, color, x, y) => rect(x, y, 11, 12, color, 1) + label(x + 5.5, y + 9.4, 10, NAVY, letter);
    const press =
      circle(58, -33, 12, "none", ` stroke="${dark}" stroke-width="3.4"`) + line("M58 -45v24M46 -33h24M49.6 -41.4l16.8 16.8M66.4 -41.4l-16.8 16.8", dark, 1.8) +
      rect(50, -19, 30, 5, dark) + rect(71, -40, 6, 22, dark) + rect(69, -44, 11, 5, dark);
    return (
      line("M22 -152v-30M58 -152v-30M98 -152v-30M134 -152v-30M8 -160.5h140", K.pole, 1.4, ' stroke-opacity=".7"') +
      rect(0, -150, 156, 150, wall) + rect(0, -5, 156, 5, dark) + rect(-3, -154, 162, 6, K.cornice) + icon("typescript", 14.5, -175, 30) + neon(94.6, -166.4, 22.4, "TypeScript", sign) +
      ["TYPES", "CHECK"].flatMap((word, row) => [...word].map((letter, i) => window(letter, 9 + i * 28.6, -141 + row * 34))).join("") +
      rect(4, -70, 148, 6, K.cornice) + door(9, 24, 50, dark) + rect(42, -60, 106, 48, K.frame) + glass(44, -58, 102, 44) + press +
      type("A", CORAL, 81, -26) + type("g", PAPER, 93, -26) + type("R", BLUE, 105, -26) + type("b", YELLOW, 87, -38) + type("e", GREEN, 99, -38) +
      spill(44, 102)
    );
  },

  // An observatory with the atom of React in its globe. Tailwind CSS sells kites in its window, under ten shades of one color, and somebody upstairs already flies one.
  React({ K, night, kite, icon, neon, pane, door, spill }) {
    const [wall, blue, sign, dome, rim] = K.react;
    const [show, name] = K.tailwind;
    const flying =
      face([[146, -216], [155, -203], [146, -186], [137, -203]], "#38bdf8") + face([[146, -216], [155, -203], [146, -203]], "#7dd3fc") + face([[137, -203], [146, -203], [146, -186]], "#0284c7") +
      line("M146 -186q5 6 0 11t2 11", K.pole, 1) + face([[143, -177], [148, -175], [143, -173]], YELLOW) + face([[150, -169], [145, -167], [150, -165]], CORAL);
    const neighbor = circle(138, -88, 3.4, K.skin) + path("M134.2 -89.4a3.9 3.9 0 0 1 7.6 -.2q-3.6 1.4 -7.6 .2z", HAIR[2]) + path("M132.5 -78q0 -6 5.5 -6t5.5 6z", K.clothes[1]) + line("M141 -81l3.4 -8", K.skin, 1.8, ROUND);
    const forSale = (color, x) => face([[x, -33], [x + 6, -24.5], [x, -14.5], [x - 6, -24.5]], color) + face([[x, -33], [x + 6, -24.5], [x, -24.5]], "#ffffff", ' fill-opacity=".4"');
    const shades = ["#f0f9ff", "#e0f2fe", "#bae6fd", "#7dd3fc", "#38bdf8", "#0ea5e9", "#0284c7", "#0369a1", "#075985", "#0c4a6e"];
    return (
      circle(80, -141, 35, dome, ` stroke="${rim}" stroke-width="3"`) +
      rect(4, -106, 152, 106, wall) + rect(0, -112, 160, 7, K.cornice) +
      circle(80, -141, 33, "url(#halo)") + `<g class="atom">${icon("react", 80, -141, 54)}</g>` +
      neon(80, -79, 28, "React", sign) + pane(14, -98, 16, 20, false) + pane(130, -98, 16, 20) + neighbor +
      door(12, 22, 48, blue) + rect(44, -58, 110, 46, K.frame) + rect(46, -56, 106, 42, show) + neon(99, -38.5, 15.6, "Tailwind CSS", name) +
      icon("tailwindcss", 99, -24.5, 32) + forSale(CORAL, 62) + forSale(PURPLE, 136) +
      shades.map((color, i) => path(`M${44 + i * 11} -70h11l${n(i * 0.6 - 2.4)} 11a5.8 4 0 0 1 -11.6 0z`, color)).join("") +
      `<g class="kite">${line(`M144.4 -89C141 ${-132 + kite * 0.5} 149 ${-170 + kite} 147 ${-196 + kite}`, K.pole, 0.8)}<g transform="translate(0 ${kite}) rotate(24 146 -200)">${flying}</g></g>` +
      spill(46, 106)
    );
  },

  // The tower next door to React, with its logo under the arch. Its windows light up a few at a time, as a page that streams.
  "Next.js"({ K, night, icon, neon, spill }) {
    const [body, dim] = K.next;
    const pattern = [[1, 0, 1, 1, 0, 1, 1], [0, 1, 1, 0, 1, 1, 0]];
    const windows = pattern.flatMap((floor, row) => floor.map((on, i) => {
      const [x, y] = [9 + i * 14, -91 + row * 22];
      return rect(x, y, 10, 18, dim, 1) + (on ? `<g class="stream" style="animation-delay:${n(-((i * 1.3 + row * 2.1) % 8))}s">${rect(x, y, 10, 18, "url(#glass)", 1)}</g>` : "");
    })).join("");
    return (
      path("M0 0V-129H22V-150a34 34 0 0 1 68 0V-129H112V0z", body, night ? ` stroke="${K.trim}" stroke-width="1.3"` : "") +
      line("M27 -129v-21a29 29 0 0 1 58 0v21", "#ffffff", 1, ' stroke-opacity=".28"') + rect(-3, -132, 26, 5, K.cornice) + rect(89, -132, 26, 5, K.cornice) +
      circle(56, -149, 24, "#ffffff") + icon("nextjs", 56, -149, 44.5) + neon(56, -102, 26, "Next.js", "#ffffff") + windows +
      rect(-3, -45, 118, 5, K.cornice) + [8, 28, 57, 84].map((x, i) => rect(x, -36, [17, 26, 26, 20][i], 36, "url(#glass)")).join("") + rect(50.5, -20, 1.5, 8, body) + rect(59, -20, 1.5, 8, body) + spill(12, 88)
    );
  },

  // A server is a shop that never closes.
  "Node.js"({ K, night, icon, glass, spill }) {
    const [wall, green, sign] = K.node;
    const cat =
      path("M0 0c-1 -8 4 -12 10 -11l3 -5l2 3l4 0l1 -3l2 5c1 4 -1 7 -4 8l0 3z", "#f59a4c") +
      line("M1 -1c-7 0 -8 -5 -5 -9", "#f59a4c", 2.4, `${ROUND} class="tail"`);
    const goods = [CORAL, BLUE, GREEN, YELLOW, PAPER, PURPLE];
    const next = random("shelves");
    let shelves = "";
    for (const y of [-42, -28, -14]) {
      shelves += rect(7, y, 44, 1.6, K.shelf);
      for (let x = 8.5; x < 47; x += 5) {
        const height = 5 + next() * 4;
        shelves += rect(x, y - height, 3.8, height, goods[Math.floor(next() * goods.length)]);
      }
    }
    return (
      line("M52 -100v-12M66 -100v-12", K.pole, 2) + path("M59 -143.4l16.6 9.6v19.2l-16.6 9.6l-16.6 -9.6v-19.2z", night ? "#10241a" : "#ffffff") + icon("nodejs", 59, -124.2, 38) +
      at(13, -100, cat) +
      rect(0, -98, 80, 98, wall) + rect(-2, -101, 84, 5, K.cornice) + rect(0, -88, 80, 24, green) + label(40, -70, 19.5, sign, "Node.js") +
      rect(0, -64, 80, 3, "#ffb224") + rect(0, -61, 80, 2, "#ffffff") + rect(4, -56, 50, 46, K.frame) + glass(5.5, -54.5, 47, 43) +
      rect(57, -56, 19, 56, K.frame) + glass(58.5, -54.5, 7.2, 54) + glass(67.3, -54.5, 7.2, 54) + shelves +
      rect(56, -56, 21, 11, "#ffb224", 1) + label(66.5, -47.6, 9, NAVY, "24h") + spill(4, 72)
    );
  },

  // A bank, which also depends on its columns.
  Postgres({ K, night, icon, spill }) {
    const [stone, shade, ink] = K.postgres;
    const hall = night ? NAVY : "#8f9bb0";
    const column = (x) =>
      rect(x, -76, 11, 64, stone) + rect(x + 7.6, -76, 3.4, 64, shade) + line(`M${x + 3} -73v58M${x + 5.8} -73v58`, shade, 0.8) +
      rect(x - 2, -80, 15, 4.5, stone) + rect(x - 2, -14, 15, 4, stone);
    return (
      rect(4, -80, 100, 70, hall) + path("M43 -10v-20a11 11 0 0 1 22 0v20z", night ? LIT : "#3f5f86") + rect(53, -41, 2, 31, hall) + icon("postgresql", 54, -60, 35, night ? "#ffffff" : "#000000") +
      column(5) + column(23) + column(74) + column(92) +
      rect(1, -10, 106, 5, stone) + rect(-3, -5, 114, 5, shade) + rect(0, -103, 108, 23, stone) + rect(0, -82, 108, 2.4, shade) + label(54, -86.4, 18.5, ink, "Postgres") +
      face([[-5, -103], [54, -134], [113, -103]], shade) + face([[7, -105.5], [54, -130], [101, -105.5]], stone) +
      circle(54, -114.5, 7.6, night ? LIT : "#ffffff", ` stroke="${ink}" stroke-width="1.4"`) + line("M54 -114.5v-4.6M54 -114.5l3.2 2", ink, 1.3, ROUND) +
      spill(41, 26)
    );
  },

  // A workshop that welds cars, with some rust on its sign.
  Rust({ K, night, icon, spill }) {
    const [wall, plate, sign, mark] = K.rust;
    let ribs = "";
    for (let x = 4; x < 88; x += 5) ribs += line(`M${x} -80v80`, "#000000", 1, ' stroke-opacity=".13"');
    const lift =
      rect(41, -10, 4, 10, K.pole) + rect(24, -13, 36, 3, K.pole) + path("M24 -14v-7q1 -2 5 -2l4 -6h14l6 6q6 0 6 4v5z", BLUE) +
      path("M34.5 -24l2.6 -3.6h4v3.6zM43 -24v-3.6h3.6l3.6 3.6z", night ? "#1f284c" : "#2a3650") + circle(30, -14, 3.4, DARK) + circle(52, -14, 3.4, DARK);
    const welder =
      circle(69, -19, 3.2, "#ffb224") + path("M65.5 -15.6h7v9h-7z", "#ffb224") + line("M67 -7v7M71 -7v7", "#3a2a20", 2.2) + line("M66 -12l-6 -1", "#ffb224", 2, ROUND) +
      `<g class="spark">${line("M58 -13l-5 -5M58 -13l-6 1M58 -13l-4 5M58 -13l1 -6M58 -13l2 5", "#fff3b0", 1.2, ROUND)}${circle(58, -13, 2, "#ffffff")}</g>`;
    const bolt = (x, y) => circle(x, y, 1.3, "#ffffff", ' fill-opacity=".55"');
    return (
      line("M44 -88v-14", K.pole, 2.4) + icon("rust", 44, -124, 46, mark) + path("M0 -82v-18l29.3 18v-18l29.3 18v-18l29.4 18v82h-88z", wall) +
      path("M0 -100l29.3 18h-4.6l-24.7 -15zM29.3 -100l29.3 18h-4.6l-24.7 -15zM58.6 -100l29.4 18h-4.6l-24.8 -15z", night ? LIT : "#a9d6ef", ' fill-opacity=".85"') + ribs +
      rect(10, -46, 68, 46, night ? "#241a1f" : "#5b4338") + rect(10, -49, 68, 13, K.pole) + line("M10 -45.5h68M10 -42h68M10 -38.5h68", "#000000", 0.9, ' stroke-opacity=".3"') +
      lift + welder +
      rect(9, -79, 70, 28, plate, 2) + bolt(13, -75) + bolt(75, -75) + bolt(13, -55) + bolt(75, -55) +
      path("M18 -51h3v7l-1.5 2l-1.5 -2zM57 -51h4v4l-2 3l-2 -3z", plate, ' fill-opacity=".75"') + label(44, -56.5, 25, sign, "Rust", ' letter-spacing=".6"') + spill(12, 64)
    );
  },
  // Java is also a coffee, and Spring grows in the window of this one. Its vases are boots.
  Java({ K, night, icon, neon, pane, door, spill }) {
    const [wall, sign, stripe] = K.java;
    const [show, name] = K.spring;
    const flower = (x, y, r, color) => circle(x, y, r, color) + circle(x, y, r * 0.4, YELLOW);
    const boot = (x, color, [left, middle, right]) =>
      `<g transform="translate(${x} -13.5) scale(.66)">${line("M3.5 -16l-3 -7M3.5 -16l.5 -11M3.5 -16l4 -6.5", "#2f7d3a", 1.4) + flower(0.5, -23, 3.2, left) + flower(4, -27.5, 3.2, middle) + flower(7.6, -22.6, 3.2, right)}` +
      `${path("M0 -16h7v8q0 1.5 2 2q4 1 4 5h-13z", color) + rect(-0.5, -17, 8, 2, "#ffffff") + rect(-0.5, -2, 14, 2, night ? "#c9d3f0" : NAVY)}</g>`;
    const awning = Array.from({ length: 11 }, (_, i) => path(`M${n(i * 11.6 + 0.2)} -70h11.6l${n(i * 0.5 - 2.2)} 11a6 4 0 0 1 -12.1 0z`, i % 2 ? "#fff3e2" : stripe)).join("");
    return (
      rect(104, -128, 11, 18, night ? "#5b3524" : "#cf9f78") + rect(102, -130, 15, 4, K.cornice) +
      `<g class="steam">${line("M107 -133q-3 -4 0 -7t0 -6M112 -133q-3 -4 0 -7t0 -6", night ? "#ffffff" : "#8b98ab", 1.6, `${ROUND} stroke-opacity=".7"`)}</g>` +
      rect(0, -110, 128, 110, wall) + rect(-3, -114, 134, 6, K.cornice) + circle(64, -125, 25, stripe) + circle(64, -125, 22.5, "#fff8ee") + icon("java", 64, -126, 38) +
      pane(10, -99, 15, 18) + pane(103, -99, 15, 18, false) + neon(64, -77, 25, "Java", sign) +
      door(9, 20, 48, night ? "#4a2a1b" : "#a9653f") + rect(35, -61, 88, 50, K.frame) + rect(37, -59, 84, 46, show) +
      icon("spring", 53.5, -32.5, 26) + neon(94.5, -40.6, 15.6, "Spring", name) + boot(74, "#c44429", [PURPLE, CORAL, PAPER]) + boot(90, "#1b7fb8", [CORAL, PAPER, PURPLE]) + boot(106, "#e9b51f", [PAPER, PURPLE, CORAL]) +
      awning + spill(37, 84)
    );
  },
};

// ---- On the sidewalk and on the road

const PIECES = {
  // A playwright writes for the theater, and this one is on tour: a double-decker with the masks and the lights of its marquee.
  bus({ K, night, icon, headlight }) {
    const [body, shade, board, ink] = K.playwright;
    const glass = night ? "#ffd98a" : "#bfe0f2";
    const passenger = (x, i) => circle(x, -72, 3.2, K.skin) + path(`M${n(x - 3.6)} -73.4a3.7 3.7 0 0 1 7.2 -.2q-3.4 1.4 -7.2 .2z`, HAIR[i]) + path(`M${n(x - 4.5)} -67q0 -2.6 4.5 -2.6t4.5 2.6z`, K.clothes[i]);
    const wheel = (x) => circle(x, -5, 7.4, TIRE, ` stroke="${night ? "#3d4a78" : TIRE}" stroke-width="1"`) + circle(x, -5, 3, HUB);
    // Every second bulb blinks later.
    const bulbs = ["", ""];
    for (let i = 6; i < 20; i++) for (const [y, turn] of [[-62, 0], [-35, 1]]) bulbs[(i + turn) % 2] += `M${n(8 + i * 7.55)} ${y}a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0`;
    return (
      path("M3 -8v-72q0 -6 6 -6h142q6 0 7 6l3 34v38z", body) + rect(3, -14, 158, 6, shade) +
      [8, 28.5, 49, 69.5, 90, 110.5, 131].map((x) => rect(x, -81, 17.5, 14, glass, 1.5)).join("") + path("M151.5 -81h2q3 0 3.5 4l1 10h-6.5z", glass) + passenger(57.8, 0) + passenger(78.3, 1) + passenger(119.3, 2) +
      [8, 28.5, 49, 69.5, 90].map((x) => rect(x, -30, 17.5, 13, glass, 1.5)).join("") + rect(112, -30, 14, 22, glass, 1) + rect(118.4, -30, 1.2, 22, body) + path("M131 -30h27.6l1.2 13h-28.8z", glass) +
      rect(3, -65, 157, 33, shade) + rect(6, -59.5, 152, 22, board, 1) + rect(5, -66, 45, 35, board, 4) + path(bulbs[0], "#ffe08a", ' class="bulb"') + path(bulbs[1], "#ffe08a", ' class="bulb" style="animation-delay:-.6s"') +
      label(104, -43.7, 18.8, ink, "Playwright") +
      icon("playwright", 27.5, -48.6, 45) +
      rect(156, -13, 5, 4, YELLOW) + rect(3, -13, 3, 4, "#ffb3a8") + headlight(174, -9, 17, 7.5) + wheel(30) + wheel(138)
    );
  },

  // Docker carries containers.
  truck({ K, night, icon, headlight }) {
    const [side, rib, sign, cab] = K.docker;
    const wheel = (x) => circle(x, -5, 7.4, TIRE) + circle(x, -5, 3, HUB);
    let ribs = "";
    for (let x = 5; x < 134; x += 6) ribs += line(`M${x} -50v38`, rib, 1.2, ' stroke-opacity=".6"');
    return (
      rect(0, -53, 134, 43, side, 1.5) + ribs + rect(0, -53, 134, 3, cab) + rect(0, -13, 134, 3, cab) + icon("docker", 28.5, -31, 51) + label(94.5, -24, 20.5, sign, "Docker") +
      rect(0, -10, 138, 4, night ? DARK : "#3a4256") + path("M137 -6v-34h17q4 0 6 4l6 13v17z", cab) + path("M143 -36h10q3 0 4 3l4 10h-18z", night ? "#26315c" : "#d6eefb") +
      rect(161, -16, 5, 4, YELLOW) + rect(135, -9, 32, 4, K.pole) + headlight(178, -10, 18, 8) + wheel(16) + wheel(32) + wheel(148)
    );
  },

  bush: ({ leaves }) => circle(-4.2, -4.2, 4.8, leaves[0]) + circle(3.6, -4.8, 5.4, leaves[0]) + circle(0, -7.2, 4.8, leaves[1]),
  tree: ({ leaves, wood }) => line("M0 0v-30.4", wood, 4.2) + circle(0, -40, 16, leaves[0]) + circle(-4.5, -44, 9.6, leaves[1]),
};

const person = ({ K }, i) =>
  circle(0, -29, 3.8, K.skin) + path("M-4 -31.5a4.2 4.2 0 0 1 8 0q-4 1.5 -8 0z", HAIR[i]) + rect(-4.2, -25, 8.4, 14, K.clothes[i], 3) +
  `<g class="leg">${line("M-1.5 -12v12", "#5a678f", 2.8, ROUND)}</g><g class="leg other">${line("M1.5 -12v12", "#46558a", 2.8, ROUND)}</g>`;

const car = ({ night, headlight }, top, side) => {
  const wheel = (x) => circle(x, -4, 4.4, TIRE) + circle(x, -4, 1.7, HUB);
  return (
    `<g transform="scale(-1 1)">${headlight(30, -7, 17, 7)}${path("M-24 -4v-7q1 -4 7 -4l7 -8h16l9 8q9 0 9 6v5z", top)}${path("M-24 -6h48v2h-48z", side)}` +
    `${path("M-8 -15l4.6 -5.5h5v5.5zM4 -15v-5.5h4.5l6 5.5z", night ? "#1f284c" : "#2a3650")}${wheel(-13)}${wheel(13)}${circle(22.5, -9.5, 1.5, "#fff0c4")}</g>`
  );
};

// ---- Street

// The houses of the neighborhood, far behind the shops. `room` is how much sky the row has.
function skyline(K, width, y, room, next) {
  let out = "";
  const scale = Math.min(1, room / 180);
  for (let x = 4; x < width - 30;) {
    const w = Math.min(26 + next() * 22, width - 6 - x);
    const h = (92 + next() * 74) * scale;
    out += path(`M${n(x)} ${y}v${n(-h)}l${n(w / 2)} -13l${n(w / 2)} 13v${n(h)}z`, K.far);
    for (let left = x + 6; left < x + w - 7; left += 8) {
      for (let top = 8; top < 60; top += 11) if (next() < 0.4) out += rect(left, y - h + top, 3.6, 5, K.farLit);
    }
    x += w + next() * 8;
  }
  return out;
}

function row(T, width, { y, road, sky: [top, bottom], far, clouds, shops, sidewalk, people, traffic = [], cars = [] }) {
  const { K, night } = T;
  const next = random(`far ${far}`);
  const stars = () => Array.from({ length: Math.ceil(width / 22) }, () =>
    circle(next() * width, top + next() * (bottom - top), 0.6 + next() * 0.7, "#c9d6ff", ` fill-opacity="${n(0.3 + next() * 0.5)}"`));
  const end = y + 20 + road;
  return [
    ...(night ? stars() : clouds.map(cloud)),
    skyline(K, width, y, y - top, next),
    rect(0, y, width, 16, K.sidewalk), rect(0, y + 16, width, 4, K.curb), rect(0, y + 20, width, road, K.road), rect(0, end, width, 6, K.edge),
    traffic.length ? line(`M8 ${n(y + 20 + road * 0.52)}H${width - 8}`, K.lane, 1.4, ' stroke-dasharray="12 11"') : "",
    ...shops.map(([name, x]) => at(x, y, SHOPS[name](T))),
    ...sidewalk.map(([name, x]) => at(x, y + 5, PIECES[name](T))),
    ...people.map(([x, i, way]) => at(x, y + 11, `<g class="${way}" style="animation-duration:${26 + i * 7}s;animation-delay:${-i * 9}s">${person(T, i)}</g>`)),
    ...traffic.map(([name, x, lane]) => at(x, y + lane, PIECES[name](T))),
    ...cars.map(([body, side, time], i) => at(0, end - 3, `<g class="drive" style="animation-duration:${time}s;animation-delay:${-7 - i * 16}s">${car(T, body, side)}</g>`)),
  ].join("");
}

const motion = (width) => [
  ".cloud{animation:cloud 34s ease-in-out infinite alternate}@keyframes cloud{from{transform:translateX(-10px)}to{transform:translateX(18px)}}",
  `.drive{animation:drive 20s linear infinite;transform:translateX(${n(width * 0.36)}px)}@keyframes drive{from{transform:translateX(${width + 60}px)}to{transform:translateX(-60px)}}`,
  ".walk{animation:walk 26s linear infinite alternate}@keyframes walk{to{transform:translateX(120px)}}",
  ".back{animation:back 26s linear infinite alternate}@keyframes back{to{transform:translateX(-120px)}}",
  ".leg{animation:leg .7s ease-in-out infinite alternate;transform-origin:0 -12px}.other{animation-delay:-.7s}@keyframes leg{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}",
  ".kite{animation:kite 6s ease-in-out infinite alternate;transform-origin:144.4px -89px}@keyframes kite{from{transform:rotate(-4deg)}to{transform:rotate(3deg)}}",
  ".atom{animation:atom 40s linear infinite;transform-origin:80px -141px}@keyframes atom{to{transform:rotate(360deg)}}",
  ".stream{animation:stream 8s ease-in-out infinite}@keyframes stream{0%,62%{opacity:1}74%,86%{opacity:0}100%{opacity:1}}",
  ".spark{animation:spark 2.4s steps(1) infinite}@keyframes spark{0%,14%,28%,60%{opacity:1}7%,21%,40%,74%{opacity:0}}",
  ".bulb{animation:bulb 1.2s steps(1) infinite}@keyframes bulb{50%{opacity:.35}}",
  ".steam{animation:steam 3s ease-in-out infinite}@keyframes steam{0%{transform:translateY(3px);opacity:0}40%{opacity:1}100%{transform:translateY(-4px);opacity:0}}",
  ".tail{animation:tail 4s ease-in-out infinite alternate;transform-origin:1px -1px}@keyframes tail{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}",
  "@media (prefers-reduced-motion:reduce){.cloud,.drive,.walk,.back,.leg,.kite,.atom,.stream,.spark,.bulb,.steam,.tail{animation:none}}",
].join("");

const fade = (id, from, to) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${from}/><stop offset="1" ${to}/></linearGradient>`;

// `font` is a woff2 file in base64.
export function street({ font }) {
  const files = {};
  for (const theme of Object.keys(THEMES)) {
    const [above, below] = PAINT[theme].glass;
    const defs = `<defs><radialGradient id="halo"><stop offset=".3" stop-color="#61dafb" stop-opacity=".4"/><stop offset="1" stop-color="#61dafb" stop-opacity="0"/></radialGradient>${fade("glass", `stop-color="${above}"`, `stop-color="${below}"`)}${fade("spill", 'stop-color="#ffd98a" stop-opacity=".45"', 'stop-color="#ffd98a" stop-opacity="0"')}</defs>`;
    for (const [name, layout] of Object.entries(LAYOUTS)) {
      const T = tools(theme, layout.kite);
      files[`street-${name}-${theme}.svg`] = document(layout, LABEL, font, motion(layout.width), defs + layout.rows.map((r) => row(T, layout.width, r)).join(""));
    }
  }
  return files;
}
