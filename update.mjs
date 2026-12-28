// Reads the contribution calendar and saves the drawings in art/.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { neighborhood } from "./neighborhood.mjs";

const LOGIN = "lorenzovborges";
const TIME_ZONE = "America/Sao_Paulo";

const today = new Intl.DateTimeFormat("sv-SE", { timeZone: TIME_ZONE }).format(new Date());
const ago = (days) => new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10);

// The API answers for one year at most, and twelve months of whole weeks can be a little longer.
const query = `
  query ($login: String!, $a: DateTime!, $b: DateTime!, $c: DateTime!, $d: DateTime!) {
    user(login: $login) {
      older: contributionsCollection(from: $a, to: $b) { ...Days }
      newer: contributionsCollection(from: $c, to: $d) { ...Days }
    }
  }
  fragment Days on ContributionsCollection {
    restrictedContributionsCount
    contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
  }`;
const variables = { login: LOGIN, a: `${ago(372)}T00:00:00Z`, b: `${ago(187)}T23:59:59Z`, c: `${ago(186)}T00:00:00Z`, d: `${today}T23:59:59Z` };

const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "content-type": "application/json" },
  body: JSON.stringify({ query, variables }),
});
const { data, errors, message } = await response.json();
if (!data?.user) throw new Error(`GitHub did not send the calendar: ${message ?? JSON.stringify(errors)}`);

const { older, newer } = data.user;
const hidden = newer.restrictedContributionsCount;
if (!hidden || newer.contributionCalendar.totalContributions < hidden) {
  // Most of the work is in private repositories. Without it the neighborhood would be almost empty.
  console.log("The profile does not show private contributions, so the drawings stay as they are.");
  process.exit(0);
}

const days = {};
for (const { contributionCalendar } of [older, newer]) {
  for (const week of contributionCalendar.weeks) for (const { date, contributionCount } of week.contributionDays) days[date] = contributionCount;
}

const font = await readFile(new URL("font/bricolage-grotesque.woff2", import.meta.url), "base64");
await mkdir(new URL("art/", import.meta.url), { recursive: true });
for (const [name, svg] of Object.entries(neighborhood({ days, today, unit: "contributions", font }))) {
  await writeFile(new URL(`art/${name}`, import.meta.url), svg);
}
console.log(`Drew the twelve months until ${today}.`);
