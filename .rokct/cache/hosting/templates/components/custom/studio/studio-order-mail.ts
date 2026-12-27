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

// The two emails one order sends (hosting_sdk 1.18.0), built as plain data
// so the route hands them to the transport and the tests read them:
//
//   * the ORDER, to the orders address: every answer, every file attached,
//     Reply-To the client so a reply reaches them;
//   * the ACKNOWLEDGEMENT, to the client: thanks, the package with its price,
//     the 24-hour first render or a full refund, the Terms, how to pay, and
//     that replies and extra files go to the orders address (Reply-To it).
//
// Nobody checks that the address typed in a form belongs to whoever typed it
// (1.33.0). So a mail to that address holds only our own words, prices and
// numbers, never an answer: a stranger could send anybody a message of theirs
// in CORTEX's name. The one thing kept is a first name that is only a name
// (studioMailName). All answers go to our team alone.
//
// No figure for a phase is printed unless every step value is set in
// studio-order-config.ts (the slot); until then that block is left out.
// Pure: no transport, no environment, no network.

import { STUDIO_ADDONS, studioOrderZar } from "./studio-copy";
import { STUDIO_BANK, STUDIO_PAY_COPY } from "./studio-pay";
import { studioStepValues } from "./studio-order-config";
import {
  STUDIO_ORDER_DOMAIN,
  STUDIO_DOMAIN_CHECK_NOTE,
  STUDIO_DOMAIN_CHECK_TEXT,
  STUDIO_ORDER_FIELDS,
  STUDIO_ORDER_FLAGS,
  STUDIO_ORDER_PHASES,
  STUDIO_ORDER_PROMISE,
  STUDIO_ORDER_LOGO,
  STUDIO_PLAN_FIELDS,
  STUDIO_PLAN_MISSING,
  studioPhotoWarning,
  studioPlanQuestions,
  studioIsWebsite,
  studioOrderTerms,
  type StudioOrder,
} from "./studio-order";

export interface StudioMailAttachment {
  filename: string;
  contentType: string;
  content: Uint8Array;
}

export interface StudioMail {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
  attachments: StudioMailAttachment[];
}

export interface StudioOrderMails {
  order: StudioMail;
  ack: StudioMail;
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function oneLine(s: string): string {
  return s.replace(/[\r\n]+/g, " ").trim();
}

function groupZar(n: number): string {
  return "R" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** The price lines and the total, worked out here from the order, never trusted from the browser. */
function priceRows(order: StudioOrder): [string, string][] {
  const rows: [string, string][] = [];
  const picked = STUDIO_ADDONS.filter((a) => order.flags[a.name]);
  for (const a of picked) {
    const z = a.zar ?? null;
    if (z !== null) rows.push([`Price: ${a.label}`, `${groupZar(z)}${a.wasZar ? ` (normally ${groupZar(a.wasZar)})` : ""}`]);
  }
  const charged = studioOrderZar(order.service, picked.map((a) => a.name));
  rows.push(["Total charged (ZAR)", charged === null ? "Quoted" : groupZar(charged)]);
  return rows;
}

/** What the client's own email says about the order: the package, add-ons and prices from our lists, and how many files arrived. */
export function studioAckRows(order: StudioOrder): [string, string][] {
  const rows: [string, string][] = [["What you are ordering", order.service]];
  for (const fl of STUDIO_ORDER_FLAGS) if (order.flags[fl.name] && STUDIO_ADDONS.some((a) => a.name === fl.name)) rows.push([fl.label, "Yes"]);
  rows.push(...priceRows(order));
  if (order.files.length) rows.push(["Files we received", String(order.files.length)]);
  return rows;
}

// The rule of our server's own mails (core pulsar/mail_text.py, `greeting`),
// letter for letter: tests/test_studio_mail_strangers.py runs both on the same
// names. A name is at most 40 letters, spaces, hyphens and apostrophes; one
// with a link, a number or a sign in it is left out.
const BLANKS = /[\t-\r\x1c-\x20\x85\xa0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+/u;
const NAME_LENGTH = 40;

/** `raw` when it is only a name, else "". The only thing a visitor typed that may stand in a mail to the typed address. */
export function studioMailName(raw: string): string {
  const name = raw.split(BLANKS).filter(Boolean).join(" ");
  return [...name].length <= NAME_LENGTH && /^[\p{L}\p{M} '\u2019-]+$/u.test(name) ? name : "";
}

/** Every answer as [label, value] pairs, in the form's order; missing ones say so. */
export function studioOrderRows(order: StudioOrder): [string, string][] {
  const rows: [string, string][] = [];
  const val = order as unknown as Record<string, unknown>;
  // 1.20.8: a business plan order has no website, so its website answers are left out.
  const WEBSITE_ONLY = new Set(["colour", "likes", "domain", "domainManager", "wantedDomain", "pagesOther", "siteContact"]);
  for (const f of STUDIO_ORDER_FIELDS) {
    if (order.plan && WEBSITE_ONLY.has(f.name)) continue;
    if (f.name === "pagesOther") {
      const pages = [...order.pages];
      if (order.pagesOther) pages.push(`Other: ${order.pagesOther}`);
      rows.push(["Pages you want", pages.length ? pages.join(", ") : "Not given"]);
      continue;
    }
    if (f.name === "domain") {
      const d = order.hasDomain;
      rows.push([STUDIO_ORDER_DOMAIN.rowLabel, d === "yes" ? "Yes" : d === "no" ? "No, needs one" : "Not given"]);
      if (d === "no") rows.push(["Domain", STUDIO_ORDER_DOMAIN.needsOne]);
    }
    if (f.name === "wantedDomain") {
      if (order.hasDomain === "no") {
        rows.push([f.label, order.wantedDomain || "Not given"]);
        rows.push([
          STUDIO_ORDER_DOMAIN.checkLabel,
          `${STUDIO_DOMAIN_CHECK_TEXT[order.domainCheck || "unknown"]}. ${STUDIO_DOMAIN_CHECK_NOTE}`,
        ]);
      }
      continue;
    }
    if ((f.name === "domain" || f.name === "domainManager") && order.hasDomain !== "yes") continue;
    const v = typeof val[f.name] === "string" ? (val[f.name] as string) : "";
    rows.push([f.label, v || "Not given"]);
  }
  if (order.plan) {
    const label = Object.fromEntries(STUDIO_PLAN_FIELDS.map((f) => [f.name, f.label]));
    for (const q of studioPlanQuestions(order.service)) {
      for (const f of q.fields.filter((x) => x.startsWith("plan"))) {
        rows.push([`Plan Q${q.n}: ${label[f]}`, order.plan[f] || STUDIO_PLAN_MISSING]);
      }
    }
  }
  for (const fl of STUDIO_ORDER_FLAGS) rows.push([fl.label, order.flags[fl.name] ? "Yes" : "No"]);
  if (order.logoKind) rows.push([STUDIO_ORDER_LOGO.rowLabel, STUDIO_ORDER_LOGO.rowText[order.logoKind]]);
  // 1.20.7: the price lines in rand, the amount charged. The logo add-on
  // shows its normal price as "normally".
  rows.push(...priceRows(order));
  const warn = order.files.map((f) => studioPhotoWarning(f)).filter((w): w is string => !!w);
  if (warn.length) rows.push(["Photo quality", warn.join("\n")]);
  rows.push(["Files", order.files.length ? order.files.map((f) => `${f.name} (${f.field})`).join(", ") : "None attached"]);
  return rows;
}

const INK = "#17161B";
const MUTED = "#55545C";
const ACC = "#8C1A2D";
const RULE = "#D5D4CD";

function htmlShell(title: string, body: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title></head><body style="margin:0;background:#F2F1ED;color:${INK};font:16px/1.55 Georgia,'Times New Roman',serif"><div style="max-width:640px;margin:0 auto;padding:28px 20px">${body}<p style="margin:32px 0 0;font:13px/1.5 Arial,sans-serif;color:${MUTED}">CORTEX · Your brand, taken seriously.</p></div></body></html>`;
}

function htmlTable(rows: [string, string][]): string {
  const tr = rows
    .map(
      ([k, v]) =>
        `<tr><th align="left" valign="top" style="padding:8px 12px 8px 0;border-bottom:1px solid ${RULE};font:600 13px/1.4 Arial,sans-serif;color:${MUTED};width:38%">${esc(k)}</th><td valign="top" style="padding:8px 0;border-bottom:1px solid ${RULE};white-space:pre-wrap">${esc(v)}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse">${tr}</table>`;
}

function h(text: string): string {
  return `<h2 style="margin:28px 0 10px;font:700 13px/1.3 Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:${ACC}">${esc(text)}</h2>`;
}

function p(text: string): string {
  return `<p style="margin:0 0 12px">${esc(text)}</p>`;
}

/** Our team reads this when the thank-you email was held back (studioMayThank). */
const NOT_THANKED = "No thank-you email went to this address: it had three in the last hour.";
const FULL_TERMS = "These are the main points. The full terms and our privacy policy stand at the foot of our website.";
const NOT_YOU = "Didn't order this? Somebody may have typed your address by mistake. Ignore this email: you owe us nothing.";

/** 1.35.0: our team reads this when the studio has a business in Sticks and that did not keep the enquiry. */
export function studioNotKept(ref: string): string {
  return `This one may not be in Sticks. Look there for ${ref}, and add it by hand if it is missing.`;
}

/** One order as the text of its enquiry: every answer, and where its files are. */
export function studioOrderEnquiryText(order: StudioOrder, source: "order" | "startups"): string {
  return [
    ...studioOrderRows(order).map(([k, v]) => `${k}: ${v}`),
    ...(order.files.length ? ["The files are attached to the order email."] : []),
    source === "startups" ? "Placed on: /startups" : "Placed on: /order",
  ].join("\n");
}

/** Builds both emails for one checked order. With `thank` false the client's has no address, so it isn't sent. */
export function buildStudioOrderMails(
  order: StudioOrder,
  attachments: StudioMailAttachment[],
  cfg: { from: string; ordersEmail: string },
  ref: string,
  stepValues: readonly (number | null)[] | undefined = undefined,
  /** 1.20.7: how to pay, both options: the bank account number (or null) and the card link (or null when off). */
  pay: { account: string | null; cardUrl: string | null } = { account: null, cardUrl: null },
  /** The page the order was placed on, so the studio can see which deal page converts. */
  source: "order" | "startups" = "order",
  thank = true,
  /** False when the studio's business in Sticks did not keep it: our team's email says so. */
  kept = true,
): StudioOrderMails {
  const rows = studioOrderRows(order);
  const sourceLine = source === "startups" ? "Placed on: /startups (startups and SMMEs page)" : "Placed on: /order";
  const who = oneLine(order.name);
  const hello = studioMailName(order.name);
  const biz = oneLine(order.business);
  const service = oneLine(order.service);
  const website = studioIsWebsite(order.service);
  const terms = studioOrderTerms(cfg.ordersEmail).filter((t) => website || !t.website);
  const values = stepValues === undefined ? studioStepValues() : studioStepValues(stepValues);

  // ---- The order, to the studio --------------------------------------------
  const orderSubject = `New order ${ref}: ${service} for ${biz}`;
  const orderText = [
    `New CORTEX order ${ref}`,
    "",
    ...rows.map(([k, v]) => `${k}:\n  ${v.replace(/\n/g, "\n  ")}`),
    "",
    `Reply to this email to reach ${who} at ${order.email}.`,
    sourceLine,
    ...(thank ? [] : [NOT_THANKED]),
    ...(kept ? [] : [studioNotKept(ref)]),
  ].join("\n");
  const orderHtml = htmlShell(
    orderSubject,
    `<p style="margin:0 0 6px;font:600 12px/1.3 Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:${ACC}">New order · ${esc(ref)}</p>` +
      `<h1 style="margin:0 0 18px;font:700 26px/1.2 Arial,sans-serif">${esc(service)} for ${esc(biz)}</h1>` +
      htmlTable(rows) +
      `<p style="margin:18px 0 0;font:14px/1.5 Arial,sans-serif;color:${MUTED}">Reply to this email to reach ${esc(who)} at ${esc(order.email)}. ${attachments.length} file(s) attached.</p>` +
        `<p style="margin:6px 0 0;font:14px/1.5 Arial,sans-serif;color:${MUTED}">${esc(sourceLine)}</p>` +
        (thank ? "" : `<p style="margin:6px 0 0;font:14px/1.5 Arial,sans-serif;color:${MUTED}">${esc(NOT_THANKED)}</p>`) +
        (kept ? "" : `<p style="margin:6px 0 0;font:14px/1.5 Arial,sans-serif;color:${MUTED}">${esc(studioNotKept(ref))}</p>`),
  );

  // 1.20.7: both payment options, with the order reference as the payment
  // reference; the amount is the rand total worked out from the order.
  const P = STUDIO_PAY_COPY;
  const due = studioOrderZar(order.service, STUDIO_ADDONS.filter((x) => order.flags[x.name]).map((x) => x.name));
  const payLines = [
    due === null ? "Amount: quoted by our team before you pay." : `Amount: ${groupZar(due)} (ZAR).`,
    `${P.bankTitle}: ${STUDIO_BANK.holder}, ${STUDIO_BANK.bank}, branch ${STUDIO_BANK.branch}, account ${pay.account ?? "(our team emails you the number)"}. Reference: ${ref}.`,
    pay.cardUrl && due !== null ? `${P.cardTitle}: pay securely with PayFast at ${pay.cardUrl}` : `${P.cardTitle}: ${P.cardSoon}`,
  ];

  // ---- The acknowledgement, to the client -----------------------------------
  const ackSubject = `Thank you, we have your order (${ref}) · CORTEX`;
  const mine = studioAckRows(order);
  const received = `Thank you for your order. Your reference is ${ref}.`;
  const answers = "We have all your answers. To change or add anything, reply to this email.";
  const valueLines = values ? STUDIO_ORDER_PHASES.map((ph, i) => `${i + 1}. ${ph}: ${groupZar(values[i])}`) : [];
  const ackText = [
    hello ? `Hi ${hello},` : "Hi,",
    "",
    received,
    "",
    "WHAT YOU ORDERED",
    ...mine.map(([k, v]) => `${k}: ${v}`),
    "",
    answers,
    "",
    "WHAT HAPPENS NEXT",
    "We turn your answers into a one-page brief and send it back for you to confirm. Pay the full price (how to pay is below) before work starts.",
    ...(website ? [STUDIO_ORDER_PROMISE] : []),
    "",
    ...(values ? ["WHAT EACH PHASE IS WORTH", ...valueLines, ""] : []),
    "THE TERMS",
    ...terms.map((t, i) => `${i + 1}. ${t.b}: ${t.t}`),
    FULL_TERMS,
    "",
    "HOW TO PAY",
    ...payLines,
    `${P.startNote} ${P.popNote}`,
    "",
    "REPLIES AND EXTRA FILES",
    `Reply to this email, or send replies and extra files (logos, photos) to ${cfg.ordersEmail}, with your reference ${ref}.`,
    "",
    NOT_YOU,
    "",
    "CORTEX",
    "Your brand, taken seriously.",
  ].join("\n");
  const ackHtml = htmlShell(
    ackSubject,
    `<p style="margin:0 0 6px;font:600 12px/1.3 Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:${ACC}">Order received · ${esc(ref)}</p>` +
      `<h1 style="margin:0 0 18px;font:700 28px/1.15 Arial,sans-serif">${hello ? `Thank you, ${esc(hello)}.` : "Thank you."}</h1>` +
      p(received) +
      h("What you ordered") +
      htmlTable(mine) +
      `<p style="margin:12px 0 0">${esc(answers)}</p>` +
      h("What happens next") +
      p("We turn your answers into a one-page brief and send it back for you to confirm. Pay the full price (how to pay is below) before work starts.") +
      (website ? `<p style="margin:0 0 12px;padding:14px 16px;border-left:3px solid ${ACC};background:#FAF9F6;font-weight:700">${esc(STUDIO_ORDER_PROMISE)}</p>` : "") +
      // @studio-step-values-slot: printed only when every value is set in config.
      (values ? h("What each phase is worth") + `<ol style="margin:0 0 12px;padding-left:20px">${valueLines.map((l) => `<li>${esc(l.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>` : "") +
      h("The terms") +
      `<ol style="margin:0 0 12px;padding-left:20px">${terms.map((t) => `<li style="margin:0 0 8px"><b>${esc(t.b)}:</b> ${esc(t.t)}</li>`).join("")}</ol>` +
      p(FULL_TERMS) +
      h("How to pay") +
      payLines.map((l) => p(l)).join("") +
      // 1.21.8 (Ray): the 24 hours start on payment; other banks reply with proof of payment.
      `<p style="margin:0 0 12px;padding:14px 16px;border-left:3px solid ${ACC};background:#FAF9F6"><b>${esc(P.startNote)}</b> ${esc(P.popNote)}</p>` +
      h("Replies and extra files") +
      p(`Reply to this email, or send replies and extra files (logos, photos) to ${cfg.ordersEmail}, with your reference ${ref}.`) +
      `<p style="margin:18px 0 0;font:14px/1.5 Arial,sans-serif;color:${MUTED}">${esc(NOT_YOU)}</p>`,
  );

  return {
    order: {
      from: cfg.from,
      to: cfg.ordersEmail,
      replyTo: order.email,
      subject: oneLine(orderSubject),
      text: orderText,
      html: orderHtml,
      attachments,
    },
    ack: {
      from: cfg.from,
      to: thank ? order.email : "",
      replyTo: cfg.ordersEmail,
      subject: oneLine(ackSubject),
      text: ackText,
      html: ackHtml,
      attachments: [],
    },
  };
}

// ---- The home page brief (1.20.7) -------------------------------------------
// Ray: the home page form sends by email, like /order. One mail to the
// orders address (Reply-To the visitor) and a thank-you to the visitor. The
// brief text is ours (studioIntakeMessage, from the ticked boxes), so it may
// stand in both.
export interface StudioBrief {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export function buildStudioBriefMails(brief: StudioBrief, cfg: { from: string; ordersEmail: string }, ref: string, thank = true, kept = true): StudioOrderMails {
  const who = oneLine(brief.name);
  const name = studioMailName(brief.name);
  const hi = name ? `Hi ${name},` : "Hi,";
  const notYou = "Didn't ask for this? Somebody may have typed your address by mistake. Then ignore this email.";
  const rows: [string, string][] = [
    ["Name", who],
    ["Email", oneLine(brief.email)],
    ["Phone", oneLine(brief.phone) || "Not given"],
    ["Brief", brief.message],
  ];
  const subject = `New brief ${ref} from ${who}`;
  const order: StudioMail = {
    from: cfg.from,
    to: cfg.ordersEmail,
    replyTo: oneLine(brief.email),
    subject,
    text: [`New CORTEX brief ${ref}`, "", ...rows.map(([k, v]) => `${k}:\n  ${v.replace(/\n/g, "\n  ")}`), ...(thank ? [] : ["", NOT_THANKED]), ...(kept ? [] : ["", studioNotKept(ref)])].join("\n"),
    html: htmlShell(subject, h(`New brief · ${ref}`) + htmlTable(rows) + (thank ? "" : p(NOT_THANKED)) + (kept ? "" : p(studioNotKept(ref)))),
    attachments: [],
  };
  const ackSubject = `Thank you, we have your brief (${ref}) · CORTEX`;
  const ack: StudioMail = {
    from: cfg.from,
    to: thank ? oneLine(brief.email) : "",
    replyTo: cfg.ordersEmail,
    subject: ackSubject,
    text: [hi, "", `Thank you. We have your brief, reference ${ref}:`, "", brief.message, "", "Our team replies with the ten questions in office hours.", "", notYou, "", "CORTEX", "Your brand, taken seriously."].join("\n"),
    html: htmlShell(ackSubject, p(hi) + p(`Thank you. We have your brief, reference ${ref}:`) + htmlTable([["Brief", brief.message]]) + p("Our team replies with the ten questions in office hours.") + p(notYou)),
    attachments: [],
  };
  return { order, ack };
}

// ---- Card payment received (1.21.10) ----------------------------------------
// Ray: once PayFast's ITN is confirmed VALID and COMPLETE, the orders inbox is
// told the card payment came in and the customer is told work has started
// (Reply-To the orders inbox). The payer's details come from the ITN.
export interface StudioPaid {
  ref: string;
  amount: string;
  nameFirst: string;
  nameLast: string;
  email: string;
  pfPaymentId: string;
}

function paidAmount(raw: string): string {
  const n = Number.parseFloat(raw);
  if (!Number.isFinite(n) || n < 0) return oneLine(raw) || "Not given";
  return `R${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")} (ZAR)`;
}

export function buildStudioPaidMails(paid: StudioPaid, cfg: { from: string; ordersEmail: string }): StudioOrderMails {
  const ref = oneLine(paid.ref);
  const amount = paidAmount(paid.amount);
  const payer = oneLine(`${paid.nameFirst} ${paid.nameLast}`) || "Not given";
  const email = oneLine(paid.email);
  const rows: [string, string][] = [
    ["Reference", ref],
    ["Amount", amount],
    ["Payer", payer],
    ["Payer email", email || "Not given"],
    ["PayFast payment id", oneLine(paid.pfPaymentId) || "Not given"],
  ];
  const subject = `Card payment received: ${ref}`;
  const order: StudioMail = {
    from: cfg.from,
    to: cfg.ordersEmail,
    replyTo: email || cfg.ordersEmail,
    subject,
    text: [`Card payment received for ${ref} (PayFast, confirmed VALID and COMPLETE)`, "", ...rows.map(([k, v]) => `${k}:\n  ${v}`), "", "The 24-hour turnaround starts now."].join("\n"),
    html: htmlShell(
      subject,
      `<p style="margin:0 0 6px;font:600 12px/1.3 Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:${ACC}">Card payment · ${esc(ref)}</p>` +
        `<h1 style="margin:0 0 18px;font:700 26px/1.2 Arial,sans-serif">Card payment received</h1>` +
        htmlTable(rows) +
        `<p style="margin:18px 0 0;font:14px/1.5 Arial,sans-serif;color:${MUTED}">PayFast confirmed this payment VALID and COMPLETE. The 24-hour turnaround starts now.</p>`,
    ),
    attachments: [],
  };
  const first = studioMailName(paid.nameFirst);
  const hi = first ? `Hi ${first},` : "Hi,";
  const thanks = `Thank you, we have received your payment of ${amount} for order ${ref}.`;
  const started = "Work on your order has started, and your 24-hour turnaround starts now.";
  const replies = `Reply to this email, or write to ${cfg.ordersEmail}, with your reference ${ref}.`;
  const ackSubject = "Payment received, work has started";
  const ack: StudioMail = {
    from: cfg.from,
    to: email,
    replyTo: cfg.ordersEmail,
    subject: ackSubject,
    text: [hi, "", thanks, "", "WHAT HAPPENS NEXT", started, "", "YOUR PAYMENT", `Amount: ${amount}`, `Reference: ${ref}`, "", "REPLIES", replies, "", "CORTEX", "Your brand, taken seriously."].join("\n"),
    html: htmlShell(
      ackSubject,
      `<p style="margin:0 0 6px;font:600 12px/1.3 Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:${ACC}">Payment received · ${esc(ref)}</p>` +
        `<h1 style="margin:0 0 18px;font:700 28px/1.15 Arial,sans-serif">${first ? `Thank you, ${esc(first)}.` : "Thank you."}</h1>` +
        p(thanks) +
        h("What happens next") +
        `<p style="margin:0 0 12px;padding:14px 16px;border-left:3px solid ${ACC};background:#FAF9F6;font-weight:700">${esc(started)}</p>` +
        h("Your payment") +
        htmlTable([["Amount", amount], ["Reference", ref]]) +
        h("Replies") +
        p(replies),
    ),
    attachments: [],
  };
  return { order, ack };
}
