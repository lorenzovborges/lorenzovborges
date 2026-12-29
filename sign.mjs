// Draws the name as the sign of the neighborhood: big letters on the hill behind the shops.
import { ROUND, at, circle, cloud, fade, line, n, path, random, rect, text } from "./shapes.mjs";

const TRACKING = -0.02;
// Where each letter starts, for a size of 1. It is the spacing of the font, written here because each letter lights up on its own.
const STARTS = { Lorenzo: [0, 0.452, 1.019, 1.407, 1.946, 2.508, 2.975], Borges: [0, 0.608, 1.175, 1.565, 2.09, 2.627] };

const PAINT = {
  dark: { hills: ["#16302f", "#1a3a36"], trees: ["#1f4a41", "#2a6656"], front: ["#ffffff", "#ffe2a3"], off: "#33406f", side: "#c4502f", post: "#53618f", moon: "#ffe9b8" },
  light: { hills: ["#cfe6b8", "#bcdca3"], trees: ["#5fa06a", "#83bf86"], front: ["#24407c", "#1b2f5e"], side: "#ff7a59", post: "#8a97a8" },
};

// `drop` is how far below the top of the drawing the street starts. A hill covers what is behind it, and `tone` is its color.
export const SIGNS = {
  wide: {
    size: 120, drop: 128,
    hills: [
      { tone: 0, ridge: "M0 186C14 160 30 134 62 128S150 121 220 124S330 131 400 127S520 119 600 123S750 129 812 126S872 124 882 130S900 148 904 164", words: [["Lorenzo", 52, 124], ["Borges", 482.2, 124]] },
      { tone: 1, ridge: "M0 206C120 176 230 186 340 194S560 170 680 182S850 194 904 180", words: [] },
    ],
    trees: [[31, 150, 7], [892, 148, 7]],
    moon: [806, 28, 17], clouds: [[210, 52, 1], [560, 40, 0.8], [716, 62, 1.1]], stars: 126,
  },
  phone: {
    size: 94, drop: 212,
    hills: [
      { tone: 0, ridge: "M0 126C12 114 30 108 70 107S170 111 230 108S330 104 358 116", words: [["Lorenzo", 14, 106]] },
      { tone: 1, ridge: "M0 200C30 184 90 186 150 189S250 192 300 186S344 190 358 196", words: [["Borges", 14, 186]] },
      { tone: 0, ridge: "M0 262C70 236 130 246 190 250S310 232 358 244", words: [] },
    ],
    trees: [[346, 114, 6]],
    moon: [326, 27, 13], clouds: [[190, 36, 0.8]], stars: 110,
  },
};

// Somebody sits on the foot of the L, and somebody else, on a ladder that leans on the last letter, still paints it.
const sitting = (K) =>
  line("M-2 -1v10M2 -1v10", "#7386c0", 2.8, ROUND) + rect(-4.2, -14, 8.4, 14, K.clothes[1], 3) + line("M4 -11l5 9M-4 -11l-5 9", K.clothes[1], 2.2, ROUND) +
  circle(0, -18, 3.8, K.skin) + path("M-4 -20.5a4.2 4.2 0 0 1 8 0q-4 1.5 -8 0z", "#a8481f");

function painter(K, S) {
  const rungs = Array.from({ length: 7 }, (_, i) => `M${n((-7 - i * 9.5) * (20 / 72))} ${n(-7 - i * 9.5)}h10`).join("");
  return (
    line("M0 0L-20 -72M10 0L-10 -72", K.pole, 2, ROUND) + line(rungs, K.pole, 1.5) +
    line("M-3 -27v-10M1 -27v-10", "#5a678f", 2.8, ROUND) + rect(-5.6, -50, 8.4, 14, K.clothes[0], 3) + circle(-1.4, -54, 3.8, K.skin) + path("M-5.6 -56a4.3 4.3 0 0 1 8.4 0z", "#ffd34d") + rect(-7.6, -56.4, 6, 1.6, "#ffd34d", 0.8) +
    `<g class="roller">${line("M-4 -47l-10 -5", K.clothes[0], 2.4, ROUND)}${line("M-14 -52l-4 -7", K.pole, 1.2)}${rect(-22, -63, 9, 4.6, S.side, 1.6)}</g>` +
    line("M14 -6a4 4.4 0 0 1 8 0", K.pole, 0.9) + path("M13.6 -6h8.8l-1.2 8.6h-6.4z", "#aab4c8") + rect(13.2, -7.2, 9.6, 2.4, S.side, 0.6)
  );
}

// `ground` is where the shops stand, and the hills go down to it.
export function sign(T, layout, width, ground) {
  const { K, night } = T;
  const S = PAINT[night ? "dark" : "light"];
  const { size, hills, trees, moon: [mx, my, mr], clouds, stars } = layout;
  const next = random(`sky ${width}`);
  const sky = night
    ? Array.from({ length: Math.ceil(width / 18) }, () => circle(next() * width, 3 + next() * (stars - 3), 0.6 + next() * 0.7, "#c9d6ff", ` fill-opacity="${n(0.3 + next() * 0.5)}"`)).join("") +
      path(`M${mx} ${my - mr}a${mr} ${mr} 0 1 0 ${mr} ${n(mr * 1.25)}a${n(mr * 0.86)} ${n(mr * 0.86)} 0 0 1 ${-mr} ${n(-mr * 1.25)}z`, S.moon)
    : clouds.map(cloud).join("");
  const words = hills.flatMap((hill) => hill.words);
  const [first, last] = [words[0], words.at(-1)];
  let order = 0;
  const word = ([name, x, y]) => {
    const starts = STARTS[name].map((start, i) => n(x + (start + i * TRACKING) * size));
    const letters = [...name];
    const all = (dx, dy, fill, extra = "") => `<text x="${starts.map((s) => n(s + dx)).join(" ")}" y="${n(y + dy)}" font-size="${size}" font-weight="800" fill="${fill}"${extra}>${name}</text>`;
    const posts = starts.map((s) => `M${n(s + size * 0.12)} ${y + 2}v9M${n(s + size * 0.36)} ${y + 2}v9`).join("");
    const halo = [0.36, 0.31, 0.26, 0.21, 0.17, 0.13, 0.09, 0.05].map((width) => all(0, 0, "none", ` stroke="#ffd98a" stroke-width="${n(size * width)}" stroke-opacity=".025" stroke-linejoin="round"`));
    const side = Array.from({ length: 16 }, (_, i) => all(((16 - i) * size) / 270, ((16 - i) * size) / 432, S.side));
    return (
      line(posts, S.post, 2) + (night ? `<g class="shine">${halo.join("")}</g>` : "") + side.join("") + (night ? all(0, 0, S.off) : "") +
      letters.map((letter, i) => text(starts[i], y, size, 800, "url(#letter)", letter, night ? ` class="light" style="animation-delay:${n(0.3 + order++ * 0.13)}s"` : "")).join("")
    );
  };
  const tree = ([x, y, r]) => line(`M${x} ${y}v${n(-r * 1.3)}`, T.wood, n(r * 0.32)) + circle(x, y - r * 1.9, r, S.trees[0]) + circle(x - r * 0.26, y - r * 2.15, r * 0.6, S.trees[1]);
  return (
    sky + hills.map(({ tone, ridge, words: here }, i) => path(`${ridge}V${ground}H0z`, S.hills[tone]) + (i ? "" : trees.map(tree).join("")) + here.map(word).join("")).join("") +
    at(first[1] + size * 0.325, first[2] - size * 0.133, sitting(K)) + at(last[1] + size * 3.14, last[2] + 4, painter(K, S))
  );
}

export const signDefs = (theme) => {
  const [top, bottom] = PAINT[theme].front;
  return fade("letter", `stop-color="${top}"`, `stop-color="${bottom}"`);
};

export const signMotion =
  ".light{animation:light .7s steps(1) backwards}@keyframes light{0%{opacity:0}30%{opacity:.8}42%{opacity:.15}60%{opacity:.9}72%{opacity:.4}100%{opacity:1}}" +
  ".shine{animation:shine 2.2s ease-out backwards}@keyframes shine{0%{opacity:0}}" +
  ".roller{animation:roller 1.6s ease-in-out infinite alternate}@keyframes roller{to{transform:translateY(9px)}}";
