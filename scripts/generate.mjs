// Draws the SVG cards used in README.md. No dependencies, needs Node 20+.
//
//   GH_TOKEN=... node scripts/generate.mjs     header + live stats
//   node scripts/generate.mjs --header         header, with an empty stats card
//
// Private repository names are never saved or logged unless you turn on
// showPrivateRepoName, because this repo and its Action logs are public.

import { readFile, writeFile, mkdir } from "node:fs/promises";

// ---------- edit me ----------
const CONFIG = {
  login: process.env.GH_LOGIN || "sabinalexandru02",
  name: "Sabin Alexandru",
  role: "Full Stack Developer",
  facts: [
    ["Based in", "București, România"],
    ["Building", "neonix-ro"],
    ["Learning", "Figma"],
  ],
  hideLanguages: [], // e.g. ["Hack", "ShaderLab"]
  maxLanguages: 30, // the rest is grouped as Other
  // Keep false: private repo names would become visible to everyone.
  showPrivateRepoName: false,
};
// -----------------------------

const THEMES = {
  dark: {
    bg: "#15171c", dot: "#2a2e37", ink: "#f1f3f7", muted: "#9aa3b2", line: "#2a2e37",
    accent: "#5b87ff", onAccent: "#0d1017", guest: "#ff8a5c", handle: "#15171c",
    heat: ["#22262e", "#263a6e", "#3657a8", "#5b87ff", "#b3c8ff"],
    langs: ["#5b87ff", "#ff8a5c", "#4fc7a1", "#e6c04f", "#c58cf0", "#4cc3e6", "#f27aa5", "#a4cf5a", "#d9a27a", "#8f9bff", "#e0655f", "#7f8a9c"],
  },
  light: {
    bg: "#f0f3f8", dot: "#d3dae5", ink: "#14171d", muted: "#566072", line: "#d3dae5",
    accent: "#2f62f0", onAccent: "#ffffff", guest: "#d9531e", handle: "#ffffff",
    heat: ["#dfe5ee", "#b7c9fb", "#7f9ff7", "#2f62f0", "#173a9e"],
    langs: ["#2f62f0", "#d9531e", "#14896a", "#b08504", "#8a45c4", "#0b86a8", "#c93a72", "#5f8a12", "#96603a", "#5a5fd6", "#b3302c", "#6b7688"],
  },
};

const OUT = new URL("../assets/", import.meta.url);
const FONT = JSON.parse(await readFile(new URL("./glyphs.json", import.meta.url), "utf8"));
const W = 840;

// ---------- drawing helpers ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const glyph = (font, c) => FONT[font][c] || FONT[font]["?"];
const width = (s, size, font = "text", track = 0) =>
  [...String(s)].reduce((w, c) => w + ((glyph(font, c)[0] + track) * size) / 1000, 0);

// Text is drawn as outlines, so it looks the same on every device.
function text(s, x, y, size, fill, { font = "text", anchor = "start", track = 0 } = {}) {
  if (anchor === "end") x -= width(s, size, font, track);
  let pen = 0;
  let out = "";
  for (const c of String(s)) {
    const [adv, d] = glyph(font, c);
    if (d) out += `<path transform="translate(${pen} 0)" d="${d}"/>`;
    pen += adv + track;
  }
  return `<g fill="${fill}" transform="translate(${x.toFixed(1)} ${y}) scale(${size / 1000})">${out}</g>`;
}

function frame(t, h, title, body, css = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>${css ? `<style>${css}</style>` : ""}
<rect width="${W}" height="${h}" rx="14" fill="${t.bg}"/>
${body}
</svg>\n`;
}

const cursor = (label, color, on) => `<path d="M0 0l7 23 5-9.500 10-3.500z" fill="${color}"/>
<rect x="17" y="21" width="${(width(label, 17, "bold") + 20).toFixed(1)}" height="29" rx="6" fill="${color}"/>
${text(label, 27, 41.5, 17, on, { font: "bold" })}`;

// ---------- header ----------
function header(t) {
  const h = 340;
  const size = 82;
  const track = -22;
  const nameW = width(CONFIG.name, size, "display", track);
  const x = 48, y = 68, bw = nameW + 36, bh = 104;
  const tagW = width(CONFIG.role, 20, "bold") + 28;
  const handles = [[x, y], [x + bw, y], [x, y + bh], [x + bw, y + bh]]
    .map(([a, b]) => `<rect x="${(a - 5).toFixed(1)}" y="${b - 5}" width="10" height="10" fill="${t.handle}" stroke="${t.accent}" stroke-width="2"/>`)
    .join("");

  let fx = 48;
  const facts = CONFIG.facts.map(([k, v]) => {
    const g = text(k, fx, 276, 18, t.muted) + text(v, fx, 303, 22, t.ink, { font: "bold" });
    fx += Math.max(width(k, 18), width(v, 22, "bold")) + 48;
    return g;
  }).join("");

  const css = `
.a{animation:a 9s ease-in-out infinite}.b{animation:b 11s ease-in-out infinite}
@keyframes a{0%,18%,100%{transform:translate(0,0)}40%,58%{transform:translate(-64px,20px)}78%{transform:translate(-22px,-12px)}}
@keyframes b{0%,20%,100%{transform:translate(0,0)}45%,62%{transform:translate(-96px,-16px)}82%{transform:translate(-30px,10px)}}
@media (prefers-reduced-motion:reduce){.a,.b{animation:none}}`;

  const body = `<defs><pattern id="d" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1.200" fill="${t.dot}"/></pattern></defs>
<rect width="${W}" height="232" fill="url(#d)"/>
<path d="M0 232H${W}" stroke="${t.line}"/>
<rect x="${x}" y="${y}" width="${bw.toFixed(1)}" height="${bh}" fill="${t.bg}" stroke="${t.accent}" stroke-width="2"/>
${text(CONFIG.name, x + 18, y + 77, size, t.ink, { font: "display", track })}
${handles}
<rect x="${x}" y="${y + bh + 11}" width="${tagW.toFixed(1)}" height="32" rx="6" fill="${t.accent}"/>
${text(CONFIG.role, x + 14, y + bh + 34, 20, t.onAccent, { font: "bold" })}
<g transform="translate(${(x + bw + 3).toFixed(1)} ${y + bh + 3})"><g class="a">${cursor("Sabin", t.accent, t.onAccent)}</g></g>
<g transform="translate(580 18)"><g class="b">${cursor("you", t.guest, t.onAccent)}</g></g>
${facts}`;
  const alt = `${CONFIG.name}, ${CONFIG.role}. ${CONFIG.facts.map((f) => f.join(" ")).join(". ")}.`;
  return frame(t, h, alt, body, css);
}

// ---------- stats ----------
function heatmap(t, days, y) {
  const cell = 11.4, gap = 2.9, step = cell + gap;
  const last = days.length ? days[days.length - 1].date : new Date().toISOString().slice(0, 10);
  const end = new Date(last + "T00:00:00Z");
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - end.getUTCDay() - 51 * 7);
  const counts = new Map(days.map((d) => [d.date, d.count]));
  const cells = [];
  for (const d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    cells.push(counts.get(d.toISOString().slice(0, 10)) || 0);
  }
  // Colour steps follow your own quartiles, so quiet and busy years both read well.
  const active = cells.filter(Boolean).sort((a, b) => a - b);
  const q = (p) => active[Math.floor((active.length - 1) * p)];
  const level = (c) => (!c ? 0 : c <= q(0.25) ? 1 : c <= q(0.5) ? 2 : c <= q(0.8) ? 3 : 4);
  return cells.map((c, i) =>
    `<rect x="${(48 + Math.floor(i / 7) * step).toFixed(1)}" y="${(y + (i % 7) * step).toFixed(1)}" width="${cell}" height="${cell}" rx="2.500" fill="${t.heat[level(c)]}"/>`).join("");
}

function stats(t, s) {
  const plural = (n) => `${fmt(n)} ${n === 1 ? "day" : "days"}`;
  const scope = s.includesPrivate ? "public and private" : "public";
  const big = fmt(s.total);
  const bigW = width(big, 76, "display", -20);
  let b = text(big, 46, 98, 76, t.ink, { font: "display", track: -20 });
  b += text("contributions", 46 + bigW + 18, 70, 24, t.ink, { font: "bold" });
  b += text(`since ${s.since}, ${scope}`, 46 + bigW + 18, 97, 19, t.muted);

  b += heatmap(t, s.days, 132);

  const row = [["Commits", fmt(s.commits)], ["Pull requests", fmt(s.prs)], ["Current streak", plural(s.streak)], ["Longest streak", plural(s.longest)]];
  row.forEach(([k, v], i) => {
    const x = 48 + i * 190;
    b += text(v, x, 292, 32, i === 2 ? t.accent : t.ink, { font: "display", track: -8 }) + text(k, x, 319, 18, t.muted);
  });

  let h = 356;
  if (s.langs.length) {
    b += `<path d="M48 352H${W - 48}" stroke="${t.line}"/>`;
    const full = W - 96;
    let x = 48;
    b += `<clipPath id="c"><rect x="48" y="378" width="${full}" height="16" rx="8"/></clipPath><g clip-path="url(#c)">`;
    s.langs.forEach((l, i) => {
      const w = (full * l.pct) / 100;
      b += `<rect x="${x.toFixed(1)}" y="378" width="${Math.max(w - 2, 1).toFixed(1)}" height="16" fill="${t.langs[Math.min(i, 11)]}"/>`;
      x += w;
    });
    b += "</g>";
    s.langs.forEach((l, i) => {
      const cx = 48 + (i % 3) * 254, cy = 430 + Math.floor(i / 3) * 34;
      b += `<circle cx="${cx + 6}" cy="${cy - 6}" r="6" fill="${t.langs[Math.min(i, 11)]}"/>`;
      b += text(l.name, cx + 22, cy, 19, t.ink, { font: "bold" });
      b += text(`${l.pct < 0.1 ? "<0.1" : l.pct.toFixed(1)}%`, cx + 30 + width(l.name, 19, "bold"), cy, 19, t.muted);
    });
    h = 430 + Math.floor((s.langs.length - 1) / 3) * 34 + 34;
  }
  let lastAlt = "";
  if (s.last) {
    const when = new Date(s.last.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Bucharest" });
    let name = s.last.name;
    while (width(name, 24, "bold") > 480) name = name.slice(0, -4) + "...";
    const y = h - 10;
    b += `<path d="M48 ${y}H${W - 48}" stroke="${t.line}"/>`;
    b += text("Latest commit in", 48, y + 36, 18, t.muted) + text(name, 48, y + 65, 24, t.accent, { font: "bold" });
    b += text(when, W - 48, y + 65, 20, t.ink, { anchor: "end" });
    h = y + 97;
    lastAlt = ` Latest commit in: ${s.last.name}, ${when}.`;
  }
  const alt = `${big} contributions since ${s.since} (${scope}). ${row.map((r) => r.join(": ")).join(", ")}. Languages: ${s.langs.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(", ") || "none"}.${lastAlt}`;
  return frame(t, h, alt, b);
}

// Shown until the first Action run replaces it.
const waiting = (t) => frame(t, 150, "Stats appear after the first GitHub Action run",
  text("Stats are on their way", 48, 72, 34, t.ink, { font: "display", track: -8 }) +
  text("They appear after the first GitHub Action run.", 48, 106, 20, t.muted));

// ---------- GitHub data ----------
async function gql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GH_TOKEN}`, "content-type": "application/json", "user-agent": CONFIG.login },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 401) throw new Error("GitHub rejected the token. Create a new one and update the STATS_TOKEN secret.");
  if (!res.ok) throw new Error(`GitHub API answered with status ${res.status}`);
  const json = await res.json();
  // Error messages can mention private repos, so only the type is reported.
  // Repos blocked by an organization are skipped, the rest still counts.
  if (!json.data?.user) throw new Error(`GitHub API error: ${json.errors?.map((e) => e.type || "UNKNOWN").join(", ") || "user not found"}`);
  return json.data.user;
}

export function streaks(days) {
  let longest = 0, run = 0;
  for (const d of days) longest = Math.max(longest, (run = d.count ? run + 1 : 0));
  // A day that is not over yet does not break the streak.
  let i = days.length - 1;
  if (i >= 0 && !days[i].count) i--;
  let streak = 0;
  for (; i >= 0 && days[i].count; i--) streak++;
  return { streak, longest };
}

async function collect() {
  const login = CONFIG.login;
  const base = await gql(`query($login:String!){user(login:$login){
    id pullRequests{totalCount} contributionsCollection{contributionYears}}}`, { login });
  const now = new Date();
  const years = base.contributionsCollection.contributionYears.sort((a, b) => a - b);

  const byDate = new Map();
  let commits = 0, total = 0;
  for (const year of years) {
    const to = year === now.getUTCFullYear() ? now.toISOString() : `${year}-12-31T23:59:59Z`;
    const { contributionsCollection: c } = await gql(`query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){
      contributionsCollection(from:$from,to:$to){totalCommitContributions
        contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
      { login, from: `${year}-01-01T00:00:00Z`, to });
    commits += c.totalCommitContributions;
    total += c.contributionCalendar.totalContributions;
    for (const w of c.contributionCalendar.weeks) for (const d of w.contributionDays) byDate.set(d.date, d.contributionCount);
  }
  const today = now.toISOString().slice(0, 10);
  const days = [...byDate].map(([date, count]) => ({ date, count })).filter((d) => d.date <= today).sort((a, b) => (a.date < b.date ? -1 : 1));

  // Repos you own, plus every team or organization repo that has your commits.
  const repos = new Map();
  const sources = {
    repositories: "affiliations:[OWNER,COLLABORATOR,ORGANIZATION_MEMBER],ownerAffiliations:[OWNER,COLLABORATOR,ORGANIZATION_MEMBER],isFork:false",
    repositoriesContributedTo: "contributionTypes:[COMMIT],includeUserRepositories:true",
  };
  for (const [field, args] of Object.entries(sources)) {
    for (let after = null, more = true; more; ) {
      const { [field]: r } = await gql(`query($login:String!,$after:String,$id:ID!){user(login:$login){
        ${field}(first:25,after:$after,${args}){pageInfo{hasNextPage endCursor}
          nodes{id name isPrivate owner{login} defaultBranchRef{target{... on Commit{history(first:1,author:{id:$id}){nodes{committedDate}}}}} languages(first:50,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`, { login, after, id: base.id });
      if (!r) break;
      for (const repo of r.nodes) {
        if (!repo) continue;
        const mine = repo.owner.login === login || field === "repositoriesContributedTo" || repo.defaultBranchRef?.target?.history?.nodes?.length;
        if (mine) repos.set(repo.id, repo);
      }
      more = r.pageInfo.hasNextPage;
      after = r.pageInfo.endCursor;
    }
  }
  const sizes = new Map();
  let includesPrivate = false;
  let last = null;
  for (const repo of repos.values()) {
    if (repo.isPrivate) includesPrivate = true;
    // This profile repo holds only the card generator, so it is left out.
    if (repo.name === login && repo.owner.login === login) continue;
    const date = repo.defaultBranchRef?.target?.history?.nodes?.[0]?.committedDate;
    if (date && (!last || date > last.date)) {
      last = { date, name: repo.isPrivate && !CONFIG.showPrivateRepoName ? "Private repository" : repo.name };
    }
    // Every repo weighs the same, so one huge repo does not hide the others.
    const langs = (repo.languages?.edges || []).filter((e) => !CONFIG.hideLanguages.includes(e.node.name));
    const repoSize = langs.reduce((a, e) => a + e.size, 0);
    for (const { size, node } of langs) sizes.set(node.name, (sizes.get(node.name) || 0) + size / repoSize);
  }
  const sum = [...sizes.values()].reduce((a, b) => a + b, 0);
  const sorted = [...sizes].sort((a, b) => b[1] - a[1]).map(([name, size]) => ({ name, pct: (size / sum) * 100 }));
  const langs = sorted.slice(0, CONFIG.maxLanguages);
  if (sorted.length > langs.length) {
    langs.pop();
    langs.push({ name: "Other", pct: 100 - langs.reduce((a, l) => a + l.pct, 0) });
  }
  return { total, commits, prs: base.pullRequests.totalCount, since: years[0] ?? now.getUTCFullYear(), days, langs, last, includesPrivate, ...streaks(days) };
}

// ---------- run ----------
await mkdir(OUT, { recursive: true });
const save = (name, draw) => Promise.all(Object.entries(THEMES).map(([k, t]) => writeFile(new URL(`${name}-${k}.svg`, OUT), draw(t))));

await save("header", header);
if (process.argv.includes("--header")) {
  await save("stats", waiting);
} else {
  if (!process.env.GH_TOKEN) throw new Error("GH_TOKEN is missing");
  // The built-in Actions token starts with ghs_ and cannot see private repos.
  const fallback = process.env.GH_TOKEN.startsWith("ghs_");
  if (fallback) console.log("::warning::STATS_TOKEN was not found, so only public data was used.");
  const data = await collect();
  if (!fallback && !data.includesPrivate) console.log("::warning::STATS_TOKEN works, but it sees no private repos. Check that it has the repo scope.");
  await save("stats", (t) => stats(t, data));
  console.log(`Cards updated (${data.includesPrivate ? "with" : "without"} private repos).`);
}
