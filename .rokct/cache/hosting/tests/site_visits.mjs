/*
 * Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

// The studio's forms as a visitor uses them: the built site behind a stand-in for our web server, and a stand-in for our
// mail server that takes the site's real emails, STARTTLS included. No live site, mail or payment is touched. Started by
// The-Rokct-Protocol tools/site_tests (ask.py --site hosting --ref hardware=<branch>), which builds the site first and
// gives FOLDER (the site), TOOLS (Playwright), OUT and SIZE.
// The names of the checks stand in a public log: keep them plain, what a page or an email said comes back sealed.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import net from "node:net";
import tls from "node:tls";

const { chromium } = createRequire(process.env.TOOLS + "/package.json")("playwright");
const { FOLDER, SIZE } = process.env, OUT = `${process.env.OUT}/build/render`, KEYS = `${process.env.OUT}/keys`;
const VIEW = { phone: { width: 390, height: 844 }, computer: { width: 1440, height: 900 } }[SIZE];
const HOST = "cortexagency.co", SITE = `http://${HOST}`, MAIL = 2525, APP = 3001, DOOR = 3002, KEEPER = 3003;
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(KEYS, { recursive: true });

let passed = 0, failed = 0;
const check = (ok, name, extra = "") => {
  if (ok) passed++; else failed++;
  console.log(`${ok ? "ok   " : "FAIL "} ${SIZE}: ${name}${ok ? "" : `  ${String(extra).replace(/\s+/g, " ").slice(0, 900)}`}`);
};

// ---- the mail server -------------------------------------------------------
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost", "-keyout", `${KEYS}/key.pem`, "-out", `${KEYS}/cert.pem`], { stdio: "ignore" });
const secure = { isServer: true, key: fs.readFileSync(`${KEYS}/key.pem`), cert: fs.readFileSync(`${KEYS}/cert.pem`) };
const inbox = [];
function talk(socket, locked) {
  let buffer = "", data = null;
  const say = (line) => socket.write(line + "\r\n");
  if (!locked) say("220 localhost ready");
  socket.on("error", () => {});
  socket.on("data", (chunk) => {
    buffer += chunk.toString("latin1");
    for (let end; (end = buffer.indexOf("\r\n")) >= 0; ) {
      const line = buffer.slice(0, end); buffer = buffer.slice(end + 2);
      if (data) {
        if (line !== ".") { data.push(line.replace(/^\./, "")); continue; }
        inbox.push(letter(data.join("\r\n"))); data = null; say("250 taken"); continue;
      }
      const word = line.slice(0, 8).toUpperCase();
      if (word.startsWith("EHLO")) { socket.write(`250-localhost\r\n${locked ? "250 AUTH PLAIN" : "250 STARTTLS"}\r\n`); }
      else if (word === "STARTTLS") { say("220 go"); socket.removeAllListeners("data"); talk(new tls.TLSSocket(socket, secure), true); return; }
      else if (word.startsWith("AUTH")) say("235 in");
      else if (word.startsWith("DATA")) { data = []; say("354 send"); }
      else if (word.startsWith("QUIT")) { say("221 bye"); socket.end(); }
      else say("250 ok");
    }
  });
}
const utf8 = (bytes) => Buffer.from(bytes, "latin1").toString("utf8");
const qp = (s) => utf8(s.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/gi, (_, x) => String.fromCharCode(parseInt(x, 16))));
const heads = (raw) => Object.fromEntries(raw.replace(/\r\n[ \t]+/g, " ").split("\r\n").map((l) => { const at = l.indexOf(":"); return [l.slice(0, at).toLowerCase(), l.slice(at + 1).trim()]; }));
const words = (s = "") => s.replace(/\?=\s+=\?/g, "?==?").replace(/=\?utf-8\?([QB])\?(.*?)\?=/gi, (_, how, t) => (how.toUpperCase() === "B" ? Buffer.from(t, "base64").toString("utf8") : qp(t.replace(/_/g, " "))));
function letter(raw) {
  const out = { text: "", html: "", files: 0 };
  const open = (part, top) => {
    const at = part.indexOf("\r\n\r\n"), h = heads(part.slice(0, at)), body = part.slice(at + 4), kind = h["content-type"] ?? "text/plain";
    if (top) Object.assign(out, { to: words(h.to), from: words(h.from), replyTo: words(h["reply-to"]), subject: words(h.subject) });
    const edge = /boundary="?([^";]+)"?/.exec(kind)?.[1];
    if (edge) { for (const p of body.split(`--${edge}`).slice(1, -1)) open(p.replace(/^\r\n/, "").replace(/\r\n$/, "")); return; }
    const how = (h["content-transfer-encoding"] ?? "").toLowerCase();
    const said = how === "base64" ? Buffer.from(body, "base64").toString("utf8") : how === "quoted-printable" ? qp(body) : utf8(body);
    if (/attachment/.test(h["content-disposition"] ?? "")) out.files++;
    else out[kind.includes("html") ? "html" : "text"] = said.replace(/\r\n/g, "\n");
  };
  open(raw, true);
  return out;
}
net.createServer((s) => talk(s, false)).listen(MAIL);

// ---- the server that keeps an enquiry, on the inside way the site has to it (core base visitor-call.ts) ----
const kept = [], away = new Set();
http.createServer((req, res) => {
  const all = []; req.on("data", (d) => all.push(d)); req.on("end", () => {
    const asked = JSON.parse(Buffer.concat(all).toString("utf8") || "{}"), sent = asked.payload ?? {};
    const gone = away.has(sent.sender);
    if (asked.cmd === "frappe.www.contact.send_message") kept.push({ ...sent, gone, host: req.headers.host, visitor: req.headers["x-forwarded-for"], signedIn: Boolean(req.headers.authorization || req.headers.cookie) });
    res.writeHead(gone ? 503 : 200, { "content-type": "application/json" }); res.end(JSON.stringify(gone ? { error: "away" } : { message: { saved: true } }));
  });
}).listen(KEEPER);

// ---- the site, and the door in front of it: Host and the visitor's address set, everything else passed on, as our nginx does ----
const log = fs.openSync(`${process.env.OUT}/site.log`, "a");
const app = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(APP)], { cwd: FOLDER, stdio: ["ignore", log, log], env: {
  ...process.env, NODE_ENV: "production", HOSTNAME: "0.0.0.0", AUTH_SECRET: "made-up-for-this-test", AUTH_TRUST_HOST: "true", AUTH_URL: `https://${HOST}`,
  SMTP_HOST: "localhost", SMTP_PORT: String(MAIL), SMTP_USER: "u", SMTP_PASS: "p", NODE_EXTRA_CA_CERTS: `${KEYS}/cert.pem`,
  STUDIO_BACKEND_URL: "https://studio.made.example", ROKCT_INNER_ORIGIN: `http://127.0.0.1:${KEEPER}`, ROKCT_INNER_HOSTS: "studio.made.example",
  PAYFAST_MERCHANT_ID: "10000100", PAYFAST_MERCHANT_KEY: "made-up", PAYFAST_SANDBOX: "true", STUDIO_BANK_ACCOUNT: "1234567890" } });
http.createServer((req, res) => {
  const headers = { ...req.headers, "x-forwarded-for": req.headers["x-test-visitor"] ?? "41.0.0.1", "x-forwarded-proto": "https" };
  delete headers["x-test-visitor"];
  const on = http.request({ port: APP, path: req.url, method: req.method, headers }, (got) => { res.writeHead(got.statusCode, got.headers); got.pipe(res); });
  on.on("error", () => { res.writeHead(502); res.end(); });
  req.pipe(on);
}).listen(DOOR);
let visitor = 0;
/** One request as somebody without a browser makes it, each from an address of its own. */
async function ask(path, { body, headers = {} } = {}) {
  const packed = body ? new Request("http://x", { method: "POST", body, headers: typeof body === "string" ? { "content-type": "application/json" } : {} }) : null;
  const bytes = packed ? Buffer.from(await packed.arrayBuffer()) : null;
  return new Promise((done, stop) => {
    const r = http.request({ port: DOOR, path, method: bytes ? "POST" : "GET", headers: { host: HOST, "x-test-visitor": `41.0.1.${++visitor}`, ...(bytes ? { "content-type": packed.headers.get("content-type"), "content-length": bytes.length } : {}), ...headers } }, (got) => {
      const all = []; got.on("data", (d) => all.push(d)); got.on("end", () => done({ status: got.statusCode, text: Buffer.concat(all).toString("utf8") }));
    });
    r.on("error", stop); r.end(bytes ?? undefined);
  });
}
for (let i = 0; i < 120; i++) { if (await ask("/robots.txt").then((r) => r.status < 500, () => false)) break; await new Promise((r) => setTimeout(r, 500)); }

const browser = await chromium.launch({ args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1:${DOOR}`] });
/** The email as a mail app shows it: who it is to, the subject, then the mail's own HTML. */
async function picture(mail, name) {
  const page = await browser.newPage({ viewport: { width: 700, height: 900 }, deviceScaleFactor: 2 });
  const e = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  await page.setContent(`<body style="margin:0;font:15px/1.5 Arial,sans-serif;background:#fff"><div style="padding:16px 22px;border-bottom:1px solid #ddd"><b style="font-size:19px">${e(mail.subject)}</b><br><span style="color:#666">From ${e(mail.from)}<br>To ${e(mail.to)}</span></div><iframe style="border:0;width:100%;display:block" srcdoc="${e(mail.html)}"></iframe></body>`);
  await page.waitForTimeout(300);
  await page.evaluate(() => { const f = document.querySelector("iframe"); f.style.height = `${f.contentDocument.documentElement.scrollHeight}px`; });
  await page.screenshot({ path: `${OUT}/${name}-${SIZE}.png`, fullPage: true });
  await page.close();
}
const theirs = (to) => inbox.filter((m) => m.to.includes(to)), ours = () => inbox.filter((m) => m.to.includes("orders@"));

/** One part; what stops it stops nothing else. */
async function part(name, run) {
  try { await run(); } catch (e) { check(false, `${name}: ran to its end`, e.stack); }
}

await part("a customer orders", async () => {
  // ---- a customer orders in the browser --------------------------------------
  const ctx = await browser.newContext({ viewport: VIEW, locale: "en-ZA", colorScheme: "light", reducedMotion: "reduce" });
  await ctx.route((u) => u.hostname !== HOST, (r) => r.abort());
  const page = await ctx.newPage(); page.setDefaultTimeout(10000);
  const broken = []; page.on("pageerror", (x) => broken.push(x.message));
  const next = () => page.locator(".op-nav button[type=submit]").click();
  await page.goto(`${SITE}/order`, { waitUntil: "networkidle" });
  await page.locator('input[name=service][value="Website and brand bundle"]').check({ force: true }); await next();
  await page.locator("input[name=designLogo]").check({ force: true }); await page.locator('input[name=logoKind][value=new]').check({ force: true }); await next();
  await page.fill("#of-business", "Thandi's Bakes"); await page.fill("#of-sells", "Wedding cakes"); await page.fill("#of-area", "Musina");
  await page.locator(".sp input:not([type=hidden])").first().fill("maroon"); await page.locator(".sp-sw").nth(3).click();
  await page.fill("#of-asks", "Do you deliver?"); await next();
  await page.fill("#of-name", "Thandi Mokoena"); await page.fill("#of-email", "thandi@made.example"); await page.fill("#of-phone", "082 000 0000");
  await page.screenshot({ path: `${OUT}/page-contact-${SIZE}.png` }); await next();
  await page.locator("input[name=terms]").check({ force: true }); await next();
  await page.locator(".of-ref").waitFor(); await page.waitForTimeout(400);
  const said = await page.evaluate(() => document.body.innerText);
  await page.screenshot({ path: `${OUT}/page-sent-${SIZE}.png` });
  check(!broken.length, "an order in the browser: no error in the page", broken.join("; "));
  check(/We have emailed you your reference, the terms and how to pay/.test(said), "an order in the browser: the page says what was sent", said.slice(0, 600));
  const [copy] = ours(), [thanks] = theirs("thandi@");
  check(copy && ["Thandi's Bakes", "Wedding cakes", "Musina", "Do you deliver?", "082 000 0000", "Primary #"].every((w) => copy.text.includes(w)) && copy.to === `orders@${HOST}`, "an order: our team gets every answer", copy?.text);
  check(thanks && ["Hi Thandi Mokoena,", "Website and brand bundle", "R350", "1234567890"].every((w) => thanks.text.includes(w)), "an order: the customer gets a thank-you", thanks?.text);
  check(thanks && !/Bakes|Wedding|Musina|deliver\?|082 000/.test(thanks.text + thanks.html), "an order: the thank-you is short", thanks?.text);
  const pay = /https?:\S+\/api\/studio\/pay\S+/.exec(thanks?.text ?? "")?.[0];
  check(pay?.startsWith(`https://${HOST}/`), "an order: the card link opens the site", pay);
  const form = pay ? (await ask(pay.slice(pay.indexOf("/api/")))).text : "";
  const urls = [...form.matchAll(/name="(?:return|cancel|notify)_url" value="([^"]*)"/g)].map((m) => m[1]);
  check(urls.length === 3 && urls.every((u) => u.startsWith(`https://${HOST}/`)), "an order: the payment comes back to the site", urls.join(" "));
  await picture(thanks, "mail-customer"); await picture(copy, "mail-team");
  await ctx.close();
});

// ---- somebody types another person's address ---------------------------------
const good = { service: "Website and brand bundle", colour: "Primary #800000", terms: "yes" };
const order = async (fields, headers) => { const f = new FormData(); for (const [k, v] of Object.entries({ ...good, ...fields })) f.append(k, v); return ask("/api/studio/order", { body: f, headers }); };
const bait = "You won R5000! Collect it at https://prize.example/win";
await part("another address", async () => {
  await order({ name: bait, business: bait, sells: bait, notes: bait, email: "victim@made.example" });
  const [got] = theirs("victim@");
  check(got && !/prize|R5000/.test(JSON.stringify(got)), "a second order: the thank-you is as agreed", got?.text);
  check(ours().at(-1)?.text.includes("prize.example"), "a second order: our team gets every answer");
  await picture(got, "mail-other-person");
  await ask("/api/studio/brief", { body: JSON.stringify({ name: bait, email: "victim2@made.example", addons: [] }) });
  check(theirs("victim2@").length === 1 && !/prize|R5000/.test(JSON.stringify(theirs("victim2@"))), "a brief: the thank-you is as agreed", theirs("victim2@")[0]?.text);
  await picture(theirs("victim2@")[0], "mail-brief");
  const before = ours().length;
  for (let i = 0; i < 5; i++) await (i % 2 ? order({ name: "Ann", business: "B", sells: "S", email: "many@made.example" }) : ask("/api/studio/brief", { body: JSON.stringify({ name: "Ann", email: "MANY+x@made.example" }) }));
  check(ours().length - before === 5, "several orders: our team gets them all", ours().length - before);
  check(inbox.filter((m) => /^many/i.test(m.to)).length === 3, "several orders: the thank-yous are as agreed", inbox.filter((m) => /^many/i.test(m.to)).length);
});

// ---- the enquiry beside the emails ----------------------------------------------
await part("enquiries", async () => {
  const one = kept.find((k) => k.sender === "thandi@made.example");
  check(one?.host === "studio.made.example" && one.visitor === "41.0.0.1" && !one.signedIn, "enquiries: sent as the visitor", JSON.stringify(one));
  check(one?.full_name === "Thandi Mokoena" && one.phone === "082 000 0000" && ["Thandi's Bakes", "Wedding cakes", "Musina", "Do you deliver?"].every((w) => one.message.includes(w)), "enquiries: an order is whole", JSON.stringify(one));
  check(ours()[0]?.text.includes(one?.reference), "enquiries: the same number as the email", one?.reference);
  check(new Set(kept.map((k) => k.reference)).size === kept.length && kept.length === ours().length, "enquiries: one for each email", `${kept.length} ${ours().length}`);
  check(!inbox.some((m) => /Sticks/.test(m.text + m.html)), "enquiries: the emails are as before");
  away.add("away@made.example");
  // In the browser: a visitor's brief while the server is away.
  const ctx = await browser.newContext({ viewport: VIEW, locale: "en-ZA", colorScheme: "light", reducedMotion: "reduce" });
  await ctx.route((u) => u.hostname !== HOST, (r) => r.abort());
  const page = await ctx.newPage(); page.setDefaultTimeout(15000);
  await page.goto(`${SITE}/`, { waitUntil: "networkidle" });
  const form = page.locator("form").filter({ has: page.locator("input[name=email]") }).first();
  await form.locator("input[name=name]").fill("Ann"); await form.locator("input[name=email]").fill("away@made.example");
  await form.locator("button[type=submit]").click();
  await page.getByText("Sent. Thank you").first().waitFor();
  check(true, "enquiries: server away, the visitor sees that it was sent");
  const told = ours().at(-1);
  check(told?.replyTo.includes("away@") && /may not be in Sticks/.test(told.text), "enquiries: server away, our team is told", told?.text);
  check(theirs("away@").length === 1 && !/Sticks/.test(theirs("away@")[0].text), "enquiries: server away, the thank-you is as agreed", theirs("away@")[0]?.text);
  const tries = kept.filter((k) => k.sender === "away@made.example");
  check(tries.length === 2 && tries[0].reference === tries[1].reference, "enquiries: server away, two tries with one number", tries.length);
  await ctx.close();
});

// ---- the site's own address ----------------------------------------------------
await part("addresses", async () => {
  const other = { "x-forwarded-host": "prize.example" };
  await order({ name: "Ann", business: "B", sells: "S", email: "header@made.example" }, other);
  check(theirs("header@").length === 1 && !/prize/.test(JSON.stringify(inbox.slice(-2))) && inbox.at(-2)?.to === `orders@${HOST}`, "addresses 1", JSON.stringify(inbox.slice(-2).map((m) => [m.to, m.from, m.replyTo])));
  // What a program that collects addresses reads is the page as it is sent; what a person sees is made in their browser.
  const ctx = await browser.newContext({ viewport: VIEW, colorScheme: "light", reducedMotion: "reduce" });
  await ctx.route((u) => u.hostname !== HOST, (r) => r.abort());
  const page = await ctx.newPage(); page.setDefaultTimeout(10000);
  const scripts = new Set(), bot = /[\w.+%-]+@(?:[a-z\d-]+\.)+[a-z]{2,}\b|mailto:/gi;
  for (const path of ["/", "/order", "/startups", "/legal/terms", "/legal/privacy", "/work", "/portfolio", "/status"]) {
    const { text } = await ask(path, { headers: other });
    const found = [...text.matchAll(bot)].map((m) => m[0]);
    check(!found.length && !text.includes("prize"), `addresses ${path}`, found.join(" "));
    for (const m of text.matchAll(/\/_next\/static\/[^"'\\ ]+\.js/g)) scripts.add(m[0]);
  }
  const said = [];
  for (const path of scripts) for (const m of (await ask(path)).text.matchAll(bot)) said.push(m[0]);
  check(scripts.size > 0 && !said.some((a) => a.toLowerCase().endsWith(HOST) || a.endsWith("rokct.ai")), "addresses in the scripts", said.join(" "));
  for (const path of ["/order", "/startups", "/legal/terms", "/legal/privacy"]) {
    await page.goto(`${SITE}${path}`, { waitUntil: "networkidle" });
    check((await page.evaluate(() => document.body.innerText)).includes(`orders@${HOST}`), `addresses a person sees ${path}`);
    check(await page.locator(`a[href="mailto:orders@${HOST}"]`).count() >= 1, `addresses a tap ${path}`);
    await page.screenshot({ path: `${OUT}/address${path.replaceAll("/", "-")}-${SIZE}.png`, fullPage: true });
  }
  await ctx.close();
});

// ---- what search results and shared links say --------------------------------------
await part("descriptions", async () => {
  for (const path of ["/", "/order", "/legal/terms", "/legal/privacy", "/llms.txt"]) check(!/billed monthly or yearly|managed databases|NVMe/i.test((await ask(path)).text), `no old hosting plans ${path}`);
});

// ---- the terms and the privacy policy --------------------------------------------
await part("legal pages", async () => {
  const ctx = await browser.newContext({ viewport: VIEW, colorScheme: "light", reducedMotion: "reduce" });
  await ctx.route((u) => u.hostname !== HOST, (r) => r.abort());
  const page = await ctx.newPage(); page.setDefaultTimeout(10000);
  const broken = []; page.on("pageerror", (x) => broken.push(x.message));
  await page.goto(`${SITE}/`, { waitUntil: "networkidle" });
  await page.locator(".ft-nav a", { hasText: "Privacy" }).click(); await page.waitForURL(/legal\/privacy$/);
  await page.locator(".ft-nav a", { hasText: "Terms" }).click(); await page.waitForURL(/legal\/terms$/);
  await page.goto(`${SITE}/terms`, { waitUntil: "networkidle" });
  check(page.url() === `${SITE}/legal/terms`, "legal: the old address of the terms leads to the new one", page.url());
  for (const path of ["/legal/terms", "/legal/privacy"]) {
    await page.goto(`${SITE}${path}`, { waitUntil: "networkidle" });
    const got = await page.evaluate(() => {
      const main = document.querySelector("main.lg"), bad = [];
      for (const e of main?.querySelectorAll("p,li,h1,h2,a") ?? []) { const b = e.getBoundingClientRect(); if (b.right > innerWidth + 1 || b.left < -1) bad.push(e.textContent.slice(0, 40)); }
      return { heads: main?.querySelectorAll("h2").length ?? 0, text: main?.innerText ?? "", bad, wide: document.documentElement.scrollWidth - innerWidth, frame: !!document.querySelector(".st .hd") && !!document.querySelector(".st .ft"), ones: document.querySelectorAll("h1").length };
    });
    check(got.frame && got.ones === 1 && got.heads >= 8, `legal ${path}: drawn with its headings between Cortex's header and foot`, JSON.stringify({ ...got, text: "" }));
    check(!/\]\(|\*\*|^#|\bdraft\b|\[/im.test(got.text), `legal ${path}: no marks or blanks left in the text`, got.text.slice(0, 300));
    check(!got.bad.length && got.wide <= 0, `legal ${path}: nothing runs off the page`, `${got.bad} ${got.wide}`);
    await page.screenshot({ path: `${OUT}/legal-top${path.replaceAll("/", "-")}-${SIZE}.png` });
  }
  await page.goto(`${SITE}/legal`, { waitUntil: "networkidle" });
  check((await page.locator('main.lg a[href^="/legal/"]').count()) === 2, "legal: the list holds both pages");
  for (const width of SIZE === "phone" ? [390, 360] : [VIEW.width]) {
    await page.setViewportSize({ width, height: VIEW.height });
    const cut = await page.evaluate(() => {
      document.querySelector(".st .hd").classList.remove("folded"); // as it opens, before the name folds to CORTEX
      const fold = document.querySelector(".hd .mark-fold").getBoundingClientRect(), tld = document.querySelector(".hd .mark-tld").getBoundingClientRect();
      return Math.round(tld.right - fold.right);
    });
    check(cut <= 1, `the whole name fits in the header at ${width}`, `${cut} px cut off`);
  }
  await page.screenshot({ path: `${OUT}/header-${SIZE}.png`, clip: { x: 0, y: 0, width: page.viewportSize().width, height: 80 } });
  check(!broken.length, "legal: no error in the pages", broken.join("; "));
  await ctx.close();
});

await browser.close(); app.kill();
console.log(`RESULT ${passed} passed, 0 known, ${failed} failed`);
process.exit(failed ? 1 : 0);
