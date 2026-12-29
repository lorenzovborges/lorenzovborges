// The shapes and the document that every drawing uses.

export const n = (value) => +value.toFixed(1);

// The same text always gives the same numbers, so a window or a star does not move when the drawing is made again.
export function random(seed) {
  let a = 2166136261;
  for (const char of seed) a = Math.imul(a ^ char.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ROUND = ' stroke-linecap="round"';
export const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}"${extra}/>`;
export const line = (d, stroke, width, extra = "") => path(d, "none", ` stroke="${stroke}" stroke-width="${width}"${extra}`);
export const face = (corners, fill, extra = "") => path(`M${corners.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}z`, fill, extra);
export const circle = (x, y, r, fill, extra = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${extra}/>`;
export const rect = (x, y, width, height, fill, radius = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" fill="${fill}"${radius ? ` rx="${radius}"` : ""}/>`;
export const text = (x, y, size, weight, fill, content, extra = "") => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}"${extra}>${content}</text>`;
export const at = (x, y, piece) => `<g transform="translate(${n(x)} ${n(y)})">${piece}</g>`;

export function cloud([x, y, k], i) {
  const puff = (r, dx, dy) => `a${n(r * k)} ${n(r * k)} 0 0 1 ${n(dx * k)} ${n(dy * k)}`;
  return path(`M${x} ${y}${puff(11, 3, -21)}${puff(17, 32, -7)}${puff(13, 22, 6)}${puff(11, 4, 22)}z`, "#e3edf7", ` class="cloud" style="animation-delay:${-i * 13}s"`);
}

export const fade = (id, from, to) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${from}/><stop offset="1" ${to}/></linearGradient>`;

// `font` is a woff2 file in base64.
export const document = ({ width, height }, label, font, css, defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">` +
  `<style>@font-face{font-family:Bricolage;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:400 800}text{font-family:Bricolage,"Trebuchet MS",sans-serif}${css}</style>` +
  `<defs>${defs}</defs>${body}</svg>\n`;
