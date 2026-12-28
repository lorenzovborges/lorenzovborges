// Draws the technologies as a street, where every shop plays with its name.
// Inside a piece the ground is at 0 and up is negative, so a roof at -150 is 150 high.
import { THEMES, cloud, document, face, n, random, text } from "./neighborhood.mjs";

const LABEL = "Technologies as a street of shops: TypeScript, React, Tailwind CSS, Next.js, Node.js, Postgres, Spring, Rust, Playwright, Java and Docker.";

const [CORAL, YELLOW, GREEN, BLUE, PURPLE, PAPER, NAVY] = ["#ff7a59", "#ffd34d", "#4cc97a", "#4cc2ff", "#b48ce0", "#f4f6fb", "#1b2342"];
const [LIT, DARK, TIRE, HUB] = ["#ffd166", "#0f1428", "#0b0f1e", "#aab4c8"];
const HAIR = ["#3a2a20", "#a8481f", "#7a4a2a"];

const PAINT = {
  dark: {
    sidewalk: "#2d3960", curb: "#46548a", road: "#171f3a", lane: "#4a5789", edge: "#111830", far: "#151c33", farLit: "#3a3f55",
    frame: "#141a30", cornice: "#c9d3f0", trim: "#c9d3f0", pole: "#8492c2", shelf: "#8a6a35", glass: ["#ffe9b0", "#ffc860"], unlit: "#26315c",
    skin: "#f0c7a4", clothes: ["#ffb48f", "#8fd0ff", "#c5e08f"],
    typescript: ["#35519a", "#2a4180", "#9ccbff"], react: ["#3b4776", "#5267a8", "#6fe0ff"], tailwind: "#0c4a6e",
    node: ["#4a5a63", "#3c873a", "#ffffff"], postgres: ["#a3aed2", "#7a87b5", "#1b2342"], spring: ["#3e6a3c", "#ff8fb3", "#9be564"],
    rust: ["#5f4b50", "#b9542e", "#fff1e0"], playwright: ["#c4384a", "#8d2535", "#fff3d6", "#3a1420"], masks: ["#4cc97a", "#ff7a66"],
    java: ["#93502f", "#ffe9cf", "#ff8f5a"], next: ["#080b15", "#26315c", "#ffe9b0"], docker: ["#2496ed", "#1b78c2", "#ffffff"],
  },
  light: {
    sidewalk: "#e4e8ee", curb: "#c3cbd7", road: "#c6cedb", lane: "#ffffff", edge: "#b7a07b", far: "#eef2f7", farLit: "#dfe6ef",
    frame: "#ffffff", cornice: "#b4c2d6", trim: "#ffffff", pole: "#7d8899", shelf: "#6f8aa0", glass: ["#d6eefb", "#a9d6ef"], unlit: "#d8e6f2",
    skin: "#d9a27c", clothes: ["#e0633f", "#2f7fc4", "#5f9470"],
    typescript: ["#9cc1ef", "#7fabe2", "#174f9f"], react: ["#dde6f3", "#8fabd6", "#0b7f9f"], tailwind: "#075985",
    node: ["#eceee4", "#3c873a", "#ffffff"], postgres: ["#f1ebdd", "#d5ccb8", "#2f4d70"], spring: ["#cbe5b4", "#ef6f95", "#2f6b18"],
    rust: ["#dcc4b0", "#b7501f", "#fff4e6"], playwright: ["#d5434a", "#9c2f36", "#fff8e6", "#5a1f2b"], masks: ["#2fa45c", "#d9482f"],
    java: ["#a9552f", "#fff1dd", "#ef7a45"], next: ["#171b24", "#8fb4cc", "#ffd34d"], docker: ["#2496ed", "#1b78c2", "#ffffff"],
  },
};

// A row is a stretch of the street, and `y` is where its shops touch the ground. The phone has three rows.
const LAYOUTS = {
  wide: {
    width: 880, height: 296, kite: 0,
    rows: [{
      y: 228, road: 50, sky: [4, 110], far: "wide 11", clouds: [[184, 50, 0.95], [474, 48, 1.1], [684, 42, 0.9]],
      shops: [["TypeScript", 10], ["React", 175], ["Next.js", 345], ["Node.js", 477], ["Postgres", 572], ["Spring", 696], ["Rust", 784]],
      sidewalk: [["cart", 127], ["bush", 564], ["bush", 690]],
      people: [[222, 0, "walk"], [628, 1, "back"], [842, 2, "back"]],
      traffic: [["bus", 326, 41], ["truck", 590, 41]],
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
      shops: [["Next.js", 16], ["Node.js", 154], ["Spring", 256]], sidewalk: [["bush", 145], ["bush", 345]], people: [[150, 1, "back"]],
    }, {
      y: 632, road: 84, sky: [488, 554], far: "phone 7", clouds: [[84, 514, 0.8]],
      shops: [["Rust", 78], ["Postgres", 184]], sidewalk: [["cart", 14], ["tree", 326]], people: [[172, 2, "back"]],
      traffic: [["truck", 200, 52], ["bus", 8, 97]],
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
  return { K, night, leaves, wood, kite, neon, glass, pane, door, spill, headlight };
}

// ---- Shops

const SHOPS = {
  // A print shop, and its windows say what happens to the types.
  TypeScript({ K, night, neon, glass, door, spill }) {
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
      rect(0, -150, 156, 150, wall) + rect(0, -5, 156, 5, dark) + rect(-3, -154, 162, 6, K.cornice) + neon(78, -163.5, 29.5, "TypeScript", sign) +
      ["TYPES", "CHECK"].flatMap((word, row) => [...word].map((letter, i) => window(letter, 9 + i * 28.6, -141 + row * 34))).join("") +
      rect(4, -70, 148, 6, K.cornice) + door(9, 24, 50, dark) + rect(42, -60, 106, 48, K.frame) + glass(44, -58, 102, 44) + press +
      type("A", CORAL, 81, -26) + type("g", PAPER, 93, -26) + type("R", BLUE, 105, -26) + type("b", YELLOW, 87, -38) + type("e", GREEN, 99, -38) +
      spill(44, 102)
    );
  },

  // An observatory with an atom on the dome. Tailwind CSS sells kites in its window, under ten shades of one color, and somebody upstairs already flies one.
  React({ K, night, kite, neon, glass, pane, door, spill }) {
    const [wall, dome, sign] = K.react;
    const angles = [0, 60, 120];
    const orbits = (width, opacity) => angles.map((angle) =>
      `<ellipse cx="80" cy="-130" rx="33" ry="12" transform="rotate(${angle} 80 -130)" fill="none" stroke="${sign}" stroke-width="${width}" stroke-opacity="${opacity}"/>`).join("");
    const electrons = angles.map((angle, i) =>
      `<g transform="rotate(${angle} 80 -130)"><circle class="electron" style="animation-delay:${-i * 1.3}s" r="2.8" fill="${night ? "#ffffff" : CORAL}"/></g>`).join("");
    const flying =
      face([[146, -216], [155, -203], [146, -186], [137, -203]], "#38bdf8") + face([[146, -216], [155, -203], [146, -203]], "#7dd3fc") + face([[137, -203], [146, -203], [146, -186]], "#0284c7") +
      line("M146 -186q5 6 0 11t2 11", K.pole, 1) + face([[143, -177], [148, -175], [143, -173]], YELLOW) + face([[150, -169], [145, -167], [150, -165]], CORAL);
    const neighbor = circle(138, -88, 3.4, K.skin) + path("M134.2 -89.4a3.9 3.9 0 0 1 7.6 -.2q-3.6 1.4 -7.6 .2z", HAIR[2]) + path("M132.5 -78q0 -6 5.5 -6t5.5 6z", K.clothes[1]) + line("M141 -81l3.4 -8", K.skin, 1.8, ROUND);
    const forSale = (color, x) => face([[x, -33], [x + 6, -24.5], [x, -14.5], [x - 6, -24.5]], color) + face([[x, -33], [x + 6, -24.5], [x, -24.5]], "#ffffff", ' fill-opacity=".4"');
    const shades = ["#f0f9ff", "#e0f2fe", "#bae6fd", "#7dd3fc", "#38bdf8", "#0ea5e9", "#0284c7", "#0369a1", "#075985", "#0c4a6e"];
    return (
      path("M38 -110a42 42 0 0 1 84 0z", dome) + path("M72 -151.5a42 42 0 0 1 16 0v41.5h-16z", night ? NAVY : "#5f7fb4") +
      rect(4, -106, 152, 106, wall) + rect(0, -112, 160, 7, K.cornice) +
      (night ? orbits(7, 0.16) + orbits(4, 0.28) : "") + orbits(2, 1) + circle(80, -130, 4, sign) + electrons +
      neon(80, -79, 28, "React", sign) + pane(14, -98, 16, 20, false) + pane(130, -98, 16, 20) + neighbor +
      door(12, 22, 48, dome) + rect(44, -58, 110, 46, K.frame) + glass(46, -56, 106, 42) + label(99, -39, 16, K.tailwind, "Tailwind CSS") +
      forSale(CORAL, 66) + forSale(PURPLE, 99) + forSale(GREEN, 132) +
      shades.map((color, i) => path(`M${44 + i * 11} -70h11l${n(i * 0.6 - 2.4)} 11a5.8 4 0 0 1 -11.6 0z`, color)).join("") +
      `<g class="kite">${line(`M144.4 -89C141 ${-132 + kite * 0.5} 149 ${-170 + kite} 147 ${-196 + kite}`, K.pole, 0.8)}<g transform="translate(0 ${kite}) rotate(24 146 -200)">${flying}</g></g>` +
      spill(46, 106)
    );
  },

  // The tower next door to React. Its elevator always goes to the next floor.
  "Next.js"({ K, night, neon, spill }) {
    const [body, dim, cabin] = K.next;
    const lit = night ? LIT : "#bfe0f2";
    const windows = [[1, 1, 0], [0, 1, 1], [1, 0, 1]].flatMap((floor, row) => floor.map((on, i) => rect(10 + i * 25, -128 + row * 26, 20, 18, on ? lit : dim, 1))).join("");
    const passenger = circle(99, -14.6, 3.4, K.skin) + path("M95.2 -16a3.9 3.9 0 0 1 7.6 -.2q-3.6 1.4 -7.6 .2z", HAIR[1]) + path("M93.5 -3.5v-2.5q0 -4.6 5.5 -4.6t5.5 4.6v2.5z", K.clothes[0]);
    return (
      line("M60 -168v-15", K.pole, 2) + `<g class="bulb">${circle(60, -185, 2.6, CORAL)}</g>` +
      path("M0 0v-168h120v168z", body, night ? ` stroke="${K.trim}" stroke-width="1.3"` : "") + rect(-3, -172, 126, 6, K.cornice) + neon(60, -140, 28, "Next.js", "#ffffff") + windows +
      rect(87, -132, 24, 132, night ? "#1b2342" : "#d6eefb", 1) + line("M99 -132v132", K.pole, 0.8) +
      `<g class="lift">${rect(88.5, -23.5, 21, 22, cabin, 1)}${passenger}${rect(88.5, -23.5, 21, 2.2, K.pole)}${rect(88.5, -3.7, 21, 2.2, K.pole)}</g>` +
      rect(6, -50, 78, 4, K.cornice) + rect(10, -44, 19, 44, lit) + rect(32, -44, 12.5, 44, lit) + rect(46.5, -44, 12.5, 44, lit) + rect(62, -44, 18, 44, lit) +
      rect(42, -26, 1.4, 8, body) + rect(47.6, -26, 1.4, 8, body) + spill(10, 70)
    );
  },

  // A server is a shop that never closes.
  "Node.js"({ K, night, glass, spill }) {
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
      line("M62 -100v-10", K.pole, 2) + circle(62, -121, 14.5, green, night ? ' stroke="#7bd88f" stroke-width="1.6"' : "") + label(62, -116.6, 12.5, "#ffffff", "24h") +
      at(13, -100, cat) +
      rect(0, -98, 80, 98, wall) + rect(-2, -101, 84, 5, K.cornice) + rect(0, -88, 80, 24, green) + label(40, -70, 19.5, sign, "Node.js") +
      rect(0, -64, 80, 3, "#ffb224") + rect(0, -61, 80, 2, "#ffffff") + rect(4, -56, 50, 46, K.frame) + glass(5.5, -54.5, 47, 43) +
      rect(57, -56, 19, 56, K.frame) + glass(58.5, -54.5, 7.2, 54) + glass(67.3, -54.5, 7.2, 54) + shelves + spill(4, 72)
    );
  },

  // A bank, which also depends on its columns.
  Postgres({ K, night, spill }) {
    const [stone, shade, ink] = K.postgres;
    const hall = night ? NAVY : "#8f9bb0";
    const column = (x) =>
      rect(x, -76, 11, 64, stone) + rect(x + 7.6, -76, 3.4, 64, shade) + line(`M${x + 3} -73v58M${x + 5.8} -73v58`, shade, 0.8) +
      rect(x - 2, -80, 15, 4.5, stone) + rect(x - 2, -14, 15, 4, stone);
    return (
      rect(4, -80, 100, 70, hall) + path("M42 -10v-44a12 12 0 0 1 24 0v44z", night ? LIT : "#3f5f86") + rect(53, -66, 2, 56, hall) +
      column(5) + column(23) + column(74) + column(92) +
      rect(1, -10, 106, 5, stone) + rect(-3, -5, 114, 5, shade) + rect(0, -103, 108, 23, stone) + rect(0, -82, 108, 2.4, shade) + label(54, -86.4, 18.5, ink, "Postgres") +
      face([[-5, -103], [54, -134], [113, -103]], shade) + face([[7, -105.5], [54, -130], [101, -105.5]], stone) +
      circle(54, -114.5, 7.6, night ? LIT : "#ffffff", ` stroke="${ink}" stroke-width="1.4"`) + line("M54 -114.5v-4.6M54 -114.5l3.2 2", ink, 1.3, ROUND) +
      spill(41, 26)
    );
  },

  // A flower shop. The flower on the roof has a spring for a stem, and the vases are boots.
  Spring({ K, night, neon, glass, pane, door, spill }) {
    const [wall, pink, sign] = K.spring;
    const flower = (x, y, r, color) => circle(x, y, r, color) + circle(x, y, r * 0.4, YELLOW);
    const petals = Array.from({ length: 8 }, (_, i) => circle(37 + 8.6 * Math.cos((i * Math.PI) / 4), -157 + 8.6 * Math.sin((i * Math.PI) / 4), 5.2, pink)).join("");
    const flowerBox = (x) =>
      flower(x + 1, -94, 2.8, CORAL) + flower(x + 6.5, -95.5, 2.8, PAPER) + flower(x + 12, -94, 2.8, pink) + flower(x + 17.5, -95.5, 2.8, PURPLE) + rect(x - 3, -92, 24, 5, "#a9552f", 1);
    const boot = (x, color, [left, middle, right]) =>
      line(`M${x + 3.5} -28l-3 -7M${x + 3.5} -28l.5 -11M${x + 3.5} -28l4 -6.5`, "#2f7d3a", 1.1) + flower(x + 0.5, -35, 2.9, left) + flower(x + 4, -39.5, 2.9, middle) + flower(x + 7.6, -34.6, 2.9, right) +
      path(`M${x} -28h7v8q0 1.5 2 2q4 1 4 5h-13z`, color) + rect(x - 0.5, -29, 8, 2, "#ffffff") + rect(x - 0.5, -14, 14, 2, NAVY);
    const awning = [0, 1, 2, 3, 4, 5, 6].map((i) => path(`M${n(i * 10.6 - 0.1)} -58h10.6L${n(i * 11.7 + 7.7)} -48a5.85 4 0 0 1 -11.7 0z`, i % 2 ? "#ffffff" : pink)).join("");
    return (
      `<g class="coil">${line("M31 -127l12 -3.5l-12 -3.5l12 -3.5l-12 -3.5l12 -3.5l-6 -2", K.cornice, 2.2, `${ROUND} stroke-linejoin="round"`)}</g>` +
      `<g class="bloom">${petals}${circle(37, -157, 5.6, YELLOW)}</g>` +
      rect(0, -122, 74, 122, wall) + rect(-3, -126, 80, 6, K.cornice) + pane(12, -114, 18, 21) + pane(44, -114, 18, 21, false) + flowerBox(12) + flowerBox(44) +
      neon(37, -66, 20, "Spring", sign) + glass(6, -47, 38, 35) + door(50, 18, 44, night ? "#2b4a2d" : "#6fa65a") +
      boot(9, "#c44429", [PURPLE, CORAL, PAPER]) + boot(27, "#1b7fb8", [CORAL, PAPER, PURPLE]) + awning + spill(6, 38)
    );
  },

  // A workshop that welds cars, with some rust on its sign.
  Rust({ K, night, spill }) {
    const [wall, plate, sign] = K.rust;
    const gear =
      [0, 45, 90, 135].map((angle) => `<rect x="66.8" y="-119" width="6.4" height="32" rx="1.2" transform="rotate(${angle} 70 -103)" fill="${plate}"/>`).join("") +
      circle(70, -103, 11, plate) + circle(70, -103, 4.6, K.frame);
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
      `<g class="gear">${gear}</g>` + path("M0 -82v-18l29.3 18v-18l29.3 18v-18l29.4 18v82h-88z", wall) +
      path("M0 -100l29.3 18h-4.6l-24.7 -15zM29.3 -100l29.3 18h-4.6l-24.7 -15zM58.6 -100l29.4 18h-4.6l-24.8 -15z", night ? LIT : "#a9d6ef", ' fill-opacity=".85"') + ribs +
      rect(10, -46, 68, 46, night ? "#241a1f" : "#5b4338") + rect(10, -49, 68, 13, K.pole) + line("M10 -45.5h68M10 -42h68M10 -38.5h68", "#000000", 0.9, ' stroke-opacity=".3"') +
      lift + welder +
      rect(9, -79, 70, 28, plate, 2) + bolt(13, -75) + bolt(75, -75) + bolt(13, -55) + bolt(75, -55) +
      path("M18 -51h3v7l-1.5 2l-1.5 -2zM57 -51h4v4l-2 3l-2 -3z", plate, ' fill-opacity=".75"') + label(44, -56.5, 25, sign, "Rust", ' letter-spacing=".6"') + spill(12, 64)
    );
  },
};

// ---- On the sidewalk and on the road

const PIECES = {
  // Java is also a coffee.
  cart({ K, night }) {
    const [body, cream, stripe] = K.java;
    const wheel = (x) => circle(x, -4, 4.4, DARK) + circle(x, -4, 1.6, K.pole);
    return (
      line("M25 -28v-34", K.pole, 2) + [0, 1, 2, 3, 4, 5].map((i) => path(`M25 -72L${n(i * 9.4 - 3)} -56a4.7 3 0 0 0 9.4 0z`, i % 2 ? cream : stripe)).join("") +
      rect(0, -33, 50, 4, K.trim, 1) + rect(2, -29, 46, 23, body, 1.5) + label(25, -11.8, 16, cream, "Java") + wheel(11) + wheel(39) +
      path("M33 -42h9v5q0 4 -4.5 4t-4.5 -4z", "#ffffff") + line("M42 -40.5q3.4 0 3 2.4t-3.4 2", "#ffffff", 1.3) +
      `<g class="steam">${line("M35.5 -44q-2 -3 0 -5.5t0 -5M39.5 -44q-2 -3 0 -5.5t0 -5", night ? "#ffffff" : "#8b98ab", 1.2, `${ROUND} stroke-opacity=".75"`)}</g>` +
      rect(8, -40, 6, 7, "#c44429", 1) + rect(15.5, -39, 6, 6, "#e9b51f", 1)
    );
  },

  // A playwright writes for the theater, and this one is on tour: a double-decker with the masks and the lights of its marquee.
  bus({ K, night, headlight }) {
    const [body, shade, board, ink] = K.playwright;
    const [glad, sad] = K.masks;
    const glass = night ? "#ffd98a" : "#bfe0f2";
    const mask = (x, y, angle, color, mouth, eyes) =>
      `<g transform="translate(${x} ${y}) rotate(${angle}) scale(.68)">${path("M-14 -15q14 5 28 0q3 20 -4 27q-10 9 -20 0q-7 -7 -4 -27z", color)}${path(eyes, ink)}${path(mouth, ink)}</g>`;
    const passenger = (x, i) => circle(x, -72, 3.2, K.skin) + path(`M${n(x - 3.6)} -73.4a3.7 3.7 0 0 1 7.2 -.2q-3.4 1.4 -7.2 .2z`, HAIR[i]) + path(`M${n(x - 4.5)} -67q0 -2.6 4.5 -2.6t4.5 2.6z`, K.clothes[i]);
    const wheel = (x) => circle(x, -5, 7.4, TIRE, ` stroke="${night ? "#3d4a78" : TIRE}" stroke-width="1"`) + circle(x, -5, 3, HUB);
    // Every second bulb blinks later.
    const bulbs = ["", ""];
    for (let i = 0; i < 20; i++) for (const [y, turn] of [[-62, 0], [-35, 1]]) bulbs[(i + turn) % 2] += `M${n(8 + i * 7.55)} ${y}a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0`;
    return (
      path("M3 -8v-72q0 -6 6 -6h142q6 0 7 6l3 34v38z", body) + rect(3, -14, 158, 6, shade) +
      [8, 28.5, 49, 69.5, 90, 110.5, 131].map((x) => rect(x, -81, 17.5, 14, glass, 1.5)).join("") + path("M151.5 -81h2q3 0 3.5 4l1 10h-6.5z", glass) + passenger(57.8, 0) + passenger(78.3, 1) + passenger(119.3, 2) +
      [8, 28.5, 49, 69.5, 90].map((x) => rect(x, -30, 17.5, 13, glass, 1.5)).join("") + rect(112, -30, 14, 22, glass, 1) + rect(118.4, -30, 1.2, 22, body) + path("M131 -30h27.6l1.2 13h-28.8z", glass) +
      rect(3, -65, 157, 33, shade) + rect(6, -59.5, 152, 22, board, 1) + path(bulbs[0], "#ffe08a", ' class="bulb"') + path(bulbs[1], "#ffe08a", ' class="bulb" style="animation-delay:-.6s"') +
      label(101.6, -43.6, 20.2, ink, "Playwright") +
      mask(31.4, -47, 9, sad, "M-7 9q7 -8 14 0q-7 -4 -14 0z", "M-9 -3q4 -5 7 1q-4 1.4 -7 -1zM9 -3q-4 -5 -7 1q4 1.4 7 -1z") +
      mask(15.6, -50, -9, glad, "M-8 3q8 11 16 0q-8 4 -16 0z", "M-9 -3q3.4 -5 7 0q-3.4 -2 -7 0zM9 -3q-3.4 -5 -7 0q3.4 -2 7 0z") +
      rect(156, -13, 5, 4, YELLOW) + rect(3, -13, 3, 4, "#ffb3a8") + headlight(174, -9, 17, 7.5) + wheel(30) + wheel(138)
    );
  },

  // Docker carries containers.
  truck({ K, night, headlight }) {
    const [blue, dark, sign] = K.docker;
    const wheel = (x) => circle(x, -5, 7.4, TIRE) + circle(x, -5, 3, HUB);
    let ribs = "";
    for (let x = 5; x < 98; x += 6) ribs += line(`M${x} -49v36`, dark, 1.4, ' stroke-opacity=".55"');
    return (
      rect(0, -52, 100, 42, blue, 1.5) + ribs + rect(0, -52, 100, 3, dark) + rect(0, -13, 100, 3, dark) + label(50, -23.5, 22, sign, "Docker") +
      rect(0, -10, 104, 4, night ? DARK : "#3a4256") + path("M103 -6v-34h17q4 0 6 4l6 13v17z", PAPER) + path("M109 -36h10q3 0 4 3l4 10h-18z", night ? "#26315c" : "#33415f") +
      rect(127, -16, 5, 4, YELLOW) + rect(101, -9, 32, 4, K.pole) + headlight(144, -10, 18, 8) + wheel(16) + wheel(32) + wheel(114)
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
  ".electron{offset-path:path('M113 -130A33 12 0 1 1 47 -130A33 12 0 1 1 113 -130');animation:electron 4s linear infinite}@keyframes electron{to{offset-distance:100%}}",
  ".lift{animation:lift 18s ease-in-out -4s infinite;transform:translateY(-56.5px)}@keyframes lift{0%,8%{transform:none}16%,26%{transform:translateY(-56.5px)}32%,42%{transform:translateY(-82.5px)}48%,68%{transform:translateY(-108.5px)}86%,100%{transform:none}}",
  ".gear{animation:gear 16s linear infinite;transform-origin:70px -103px}@keyframes gear{to{transform:rotate(360deg)}}",
  ".spark{animation:spark 2.4s steps(1) infinite}@keyframes spark{0%,14%,28%,60%{opacity:1}7%,21%,40%,74%{opacity:0}}",
  ".bulb{animation:bulb 1.2s steps(1) infinite}@keyframes bulb{50%{opacity:.35}}",
  ".coil{animation:coil 5s ease-in-out infinite;transform-origin:37px -126px}@keyframes coil{0%,60%,100%{transform:none}70%{transform:scaleY(.7)}80%{transform:scaleY(1.12)}90%{transform:scaleY(.94)}}",
  ".bloom{animation:bloom 5s ease-in-out infinite}@keyframes bloom{0%,60%,100%{transform:none}70%{transform:translateY(6.2px)}80%{transform:translateY(-2.5px)}90%{transform:translateY(1.2px)}}",
  ".steam{animation:steam 3s ease-in-out infinite}@keyframes steam{0%{transform:translateY(3px);opacity:0}40%{opacity:1}100%{transform:translateY(-4px);opacity:0}}",
  ".tail{animation:tail 4s ease-in-out infinite alternate;transform-origin:1px -1px}@keyframes tail{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}",
  "@media (prefers-reduced-motion:reduce){.cloud,.drive,.walk,.back,.leg,.kite,.electron,.lift,.gear,.spark,.bulb,.coil,.bloom,.steam,.tail{animation:none}.electron{offset-distance:20%}}",
].join("");

const fade = (id, from, to) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${from}/><stop offset="1" ${to}/></linearGradient>`;

// `font` is a woff2 file in base64.
export function street({ font }) {
  const files = {};
  for (const theme of Object.keys(THEMES)) {
    const [above, below] = PAINT[theme].glass;
    const defs = `<defs>${fade("glass", `stop-color="${above}"`, `stop-color="${below}"`)}${fade("spill", 'stop-color="#ffd98a" stop-opacity=".45"', 'stop-color="#ffd98a" stop-opacity="0"')}</defs>`;
    for (const [name, layout] of Object.entries(LAYOUTS)) {
      const T = tools(theme, layout.kite);
      files[`street-${name}-${theme}.svg`] = document(layout, LABEL, font, motion(layout.width), defs + layout.rows.map((r) => row(T, layout.width, r)).join(""));
    }
  }
  return files;
}
