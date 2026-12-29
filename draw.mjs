// Saves the drawings of the profile in art/. After a change in the code: node draw.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { profile } from "./profile.mjs";

const font = await readFile(new URL("font/bricolage-grotesque.woff2", import.meta.url), "base64");
await mkdir(new URL("art/", import.meta.url), { recursive: true });
for (const [name, svg] of Object.entries(profile({ font }))) await writeFile(new URL(`art/${name}`, import.meta.url), svg);
