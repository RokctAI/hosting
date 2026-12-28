# Changelog

## 1.39.0

* usesticks.com: My websites, over `api.hosting.sites.*` (agent queue items 896; Ray 2026-12-27: "Yes"). Needs agent_sdk's Next.js half 1.52.0. Built by Claude Duet.

## 1.38.0

* A brief and an order are also kept as an enquiry in the studio's own business
  in Sticks (Ray 2026-12-23: "Cortex use it's sticks backend"): who it is from,
  every answer, and which files came along. The emails stay as they are, and the
  files go by email only. `STUDIO_BACKEND_URL` names the business's address;
  without it nothing changes.
* When that business doesn't answer, nothing is lost: the visitor's brief or
  order goes out by email as before, and our team's email says that it may not
  be in Sticks. When our mail is down and Sticks kept it, the visitor is no
  longer told to try again, except for an order with files.

## 1.37.1

* A shared link, a search result and llms.txt say what CORTEX makes, no longer
  the hosting plans in dollars that it dropped. Built by Claude Duet.

## 1.37.0

* Cortex has full terms and a privacy policy (Ray 2026-12-26: "and cortex as
  those are the ones that will go live"). The texts stand here in
  templates/data/legal/ (how-to: docs/legal.md); corporate_sdk 1.8.2 draws them
  and hosting_sdk gives them the CORTEX header, faces and footer (legal-frame.tsx).
  /terms, which said "Draft wording", leads to /legal/terms, and its old page is
  removed. The footer and the order form link both pages.
* The order form and the customer's email carry the main points of the same
  terms: due dates come by email (the status page they promised doesn't exist
  yet), what each phase is worth, two rounds of changes, work made with AI, and
  whose the work is. An order without phases (a plan, a logo, print) no longer
  promises a first render in 24 hours. Built by Claude Duet.
* On a phone the ".co" of the name in the header is no longer cut off while the
  page opens. Built by Claude Duet.
* Hosting is free for the first two years, no longer for life (Ray 2026-12-26:
  "free forever hosting might need to be change to two years"), everywhere the
  site and its emails said so. Built by Claude Duet.

## 1.34.2

* The client's words on the home page stand between real quote marks, and the
  colour picker says "don't": both showed the letters of the code (agent queue
  item 816). A test keeps such codes out of texts given to tx(). Built by
  Claude Duet.

## 1.34.1

* A backup's time on the hosting panel reads on the reader's own clock, not two hours early. Uses base_sdk 1.84.0's `storedMoment`, so base goes first (queue item 550). Built by Claude Duet.

## 1.34.0

* The orders address on /order, /startups and /terms is hidden from the programs
  that collect addresses for spam (Ray 2026-12-23: "Hide emails everywhere then
  so all sites have it hidden to bots"). People see and tap it as before; the
  page and its scripts carry it in two parts. Needs base_sdk 1.82.0. The emails
  we send are unchanged.

## 1.33.0

* The thank-you emails of the order form, the brief form and a card payment
  hold nothing a visitor typed but a name that is only a name (agent queue
  item 791). Nobody checks that the typed address is the sender's own, so a
  stranger could have CORTEX email anybody words and links of theirs. Our
  team's email still holds every answer and file. The thank-you now names
  the package, add-ons, prices, the number of files, the terms and how to pay,
  and says what to do when somebody else typed your address.
* One inbox gets three thank-you emails an hour at most, over both forms.
  Every order still reaches our team, and their email says when no thank-you
  went out.
* The orders address, the From line and the address shown on /order,
  /startups and /terms follow the Host header only. x-forwarded-host, which
  any visitor can send, is no longer read.
* The card link in the email and PayFast's return, cancel and notify
  addresses name the site. Behind our own web server Next's request.url reads
  https://localhost:3000, so they pointed there.
* The brief form takes one plain email address, like the order form.
* Words on the order form that promised "a copy" now say what is sent.
  Afrikaans is machine-drafted.

## 1.32.0

* /landing sends visitors to the studio home page (Ray 2026-12-19: "you
  can remove it"). It sold the Hosting Basic, Pro and Enterprise plans,
  which were dropped. Uses base_sdk 1.75.0's landing-redirect registry
  (needs base_sdk >= 1.75.0). The storefront's landing sections and their
  copy are removed; the header menu, site metadata and back-to-top style
  stay for the studio. Built by Claude Duet.

## 1.31.0

* The portfolio shows off our design and engineering, not a list of sites
  (Ray 2026-12-08: "this is where we show everything is intentional").
  Each site is a landscape pair: the full site, then its real elements,
  lifted from the live site and taken apart with callouts like a phone
  launch (studio-portfolio-spec.tsx). The elements and callouts come from
  the shell's `portfolio/elements.json`, curated by us
  (studio-portfolio-elements.ts has the format and the rules: never the
  same element on two sites unless the approach or use differs; a
  capability many sites share gets its own page).
* The PDF prints those pages in A4 landscape.
* Heading: "Everything here is intentional." Feature bullets and feature
  pictures are no longer drawn on site pages.

## 1.30.3

* Download PDF on /portfolio links to /portfolio/download, which serves the
  current version's PDF from the assets branch as an attachment, so no
  raw.githubusercontent.com address shows (Ray 2026-12-08, "hide it like we
  hide apk"). The page no longer carries the direct link.

## 1.30.2

* The built-in showcase list (used only when the shell's showcase/ folder
  gives no site) points at the new addresses: CORTEX at cortexagency.co and
  Polaris at polaris.cortexagency.co (Ray 2026-12-08).

## 1.30.1

Ray 2026-12-08, on the live cortexagency.co.

* The hero kicker and the phone line showed a literal "&nbsp;·&nbsp;": the
  1.23 phrase-book pass wrapped the JSX entity in `tx("...")`, which turns it
  into a plain string. The separator is now a real no-break space, dot,
  no-break space.
* The header currency pill (R ZAR / $ USD) is back, with the saved choice
  and the IP default. Prices are still set and charged in rand; dollars are
  the rand figure at the live rate. The footer keeps its one plain rate line.

## 1.30.0

* feat(portfolio): pictures beside a feature (Ray 2026-11-27). A showcase
  card may add `feature_shots`, one list of up to 3 paths on its main branch
  per feature line; the portfolio and its PDF draw them under that line, and
  each version freezes them like the other pictures. First user: Sticks
  "Ask before it acts" (invoice, contact change and plugin cards).

## 1.29.0

* feat(portfolio): CORTEX tender portfolio (Ray 2026-11-21). `/portfolio`
  shows what every client gets once (sign-in, weekly updates, English and
  Afrikaans, light and dark, hosting, install), then websites, apps, brand
  and print in separate sections, from the shell's `portfolio/current.json`.
  `/portfolio/print` is its A4 twin, which shared-workflows
  `portfolio-weekly.yml` prints to the version PDF. The snapshot is written
  weekly and only when a card or picture changed; each version freezes its
  pictures. Without a snapshot the page shows the current cards, unversioned.
  `/work`'s head links to it. Showcase cards gain optional `features`
  (up to 6 lines), curated in each site's own repo. Afrikaans is
  machine-drafted and needs a fluent skim.

## 1.28.0

* feat(portfolio): the app case study shelf counts the cards that show an app, so it
  is no longer "Coming soon" while apps exist (Ray, 11 Nov). New Brand shelf
  for logo work; Print keeps its own shelf (Ray, 21 Nov). Each shelf's count
  is the same cards its /work filter shows.

## 1.26.0

* feat(i18n): landing, order and portal text reads in Afrikaans when the visitor
  picks AF, through base_sdk 1.66.0's `tx()` and the phrase book in
  `hosting.json` `af.__phrases`. The Afrikaans is machine-drafted and needs a
  fluent skim. Floor base_sdk >= 1.66.0.

## 1.25.1

* style: landing sections rise and fade in as they scroll into view (CSS
  scroll-driven, no JS, off under reduced motion).

## 1.25.0

* feat(i18n): 102 hardcoded screen labels, headings, buttons,
  placeholders and empty-state lines in 13 files now go through
  `t("hosting.<key>")` from `@/app/lib/i18n`. The copy ships in
  `app/lib/i18n/sdk/hosting.json` (English and Afrikaans), which the host's
  compose step registers (RokctAI_frontend#229).

## 1.24.0

* Header mark folds like the Supacharge header (Ray, 2026-11-20): it reads
  CORTEX MEDIA at the top, and 1.5s after load " MEDIA" slides into CORTEX
  (500ms, as base_sdk's stem fold), then the oxblood dot shows.
  Motion is off under prefers-reduced-motion.

## 1.23.0

* Branding moves from CORTEX to CORTEX MEDIA in the footer, page titles,
  metadata, copy, order mails and WhatsApp texts. The header wordmark, the
  auth mark and PLATFORM_NAME stay CORTEX until Ray picks the header style.
* The footer credit now reads "Built with ♥ by Cortex Media" (base_sdk 1.61.0).

## 1.22.0

* /startups: the website and brand deal for startups and SMMEs has its own
  page. It renders the same order form as /order (one form, one price
  source); only the hero copy (STUDIO_STARTUPS_COPY) and the place PayFast
  returns to differ. No price is written in the startup copy.
* Menus: "Startups" is in the header (after Portfolio) and in the footer.
  The footer also links Portfolio, Order and Terms (STUDIO_FOOTER.pages).
* Each order carries `source` (order or startups). The studio email says
  "Placed on: /startups" or "Placed on: /order".
* PayFast return and cancel URLs go back to the page the order was placed
  on. Only /order and /startups are accepted (STUDIO_PAY_RETURN_PATHS);
  anything else falls back to /order. The /order card link is unchanged.
* Footer: checked for a currency toggle. There is none; the footer shows
  only the one-line rate note (StudioRateLine), so nothing was removed.
* app/startups/page.tsx is listed in manifest.json so it installs.

## 1.21.11

* Portfolio row (Ray, 2026-11-11: "only expand some. others like sticks
  never expand"). The automatic turn now opens the sites in list order,
  the next one after the last it opened, instead of whichever card was
  nearest the middle (the drift between turns skipped the same sites).
* The row can be dragged ("i should also be able to drag so i can go
  click a card i want"): press and drag sideways with a mouse, pen or a
  wide touch screen; a press that moves under 5px is still a click.

## 1.21.10

Ray on PayFast (PR #85): a confirmed card payment emails both sides.

* When PayFast's ITN passes every check, the validate call returns VALID and
  `payment_status` is COMPLETE, `/api/studio/payfast/notify` sends
  "Card payment received: <ref>" to the orders inbox (reference, amount,
  payer name and email, PayFast payment id) and "Payment received, work has
  started" to the payer's `email_address` (thanks, amount, reference, the
  24-hour turnaround has started, Reply-To the orders inbox), in the same
  style as the order acknowledgement (`buildStudioPaidMails`,
  `sendStudioPaidMails`).
* A failed send never changes the 200 to PayFast; the warning carries the
  reference only.
* Repeat ITNs for the same `pf_payment_id` are skipped within one server
  process. There is no order database yet, so after a restart or on another
  instance a repeat ITN can send the emails again.

## 1.21.9

Ray on the PayFast return (PR #85): PayFast only sends the customer back to
`/order?paid=<ref>` when the payment succeeded, so the page must not say
"we'll confirm once your payment clears".

* The paid return state now reads "Thanks, your payment went through." with
  "We've started on your order. Your reference is <ref>." under it.
* Work is still matched against PayFast's confirmation (ITN) by reference, so
  a hand-typed `?paid=` link only misleads the person who typed it.

## 1.21.8

Ray on the Pay step (PR #85): the 1.21.7 note adds friction on the page; put
it in the email the customer gets instead.

* The note is gone from the Pay step (its paragraph, the `.pay-start` CSS,
  the `pay.email` option and `popNoteEnd` are removed; the order page passes
  `{ card }` again).
* The customer's order confirmation email (the acknowledgement, Reply-To the
  orders inbox) now reads under "How to pay", in text and HTML: "Your 24-hour
  turnaround starts once we receive your payment. Paying from a bank other
  than Capitec? Reply to this email with your proof of payment and your
  reference so we can start right away." The studio's own order email is
  unchanged.

## 1.21.7

Ray on the Pay step (PR #85): "note that 24 starts once we receive payment.
if sending from other bank send POP so we start working".

* Under the bank details a highlighted note now reads: "Your 24-hour
  turnaround starts once we receive your payment. Paying from a bank other
  than Capitec? Send your proof of payment, with your reference, to
  <orders email> so we can start right away."
* The email is the order flow's existing inbox (`studioOrdersEmail`, the
  same address as the order page's contact line), passed to the form as
  `pay.email`; the link opens a mail with "Proof of payment <reference>"
  as its subject. The order flow stays email only (no WhatsApp).

## 1.21.6

Ray on the Pay step (PR #85): "lost the account I gave you", "add the SWIFT code".

* The account number was never in code: it has always come only from the
  `STUDIO_BANK_ACCOUNT` server env var (sent after the order is placed), so
  no fallback was dropped. Set `STUDIO_BANK_ACCOUNT` on Vercel to show it.
* New "SWIFT code" row with its own copy button: `CABLZAJJ` (Capitec), with an
  optional `STUDIO_BANK_SWIFT` env override. It is also in the "Scan to copy
  bank details" QR text.

## 1.21.5

Ray on the Pay step (PR #85): "let card use our theme. or make it a black card."

* The "Pay by card" card is now a black card: a near-black surface with a
  soft diagonal sheen and white type, drawn the same in light and dark.
* Its colour comes from CORTEX's own theme: the chip and the amount use the
  site accent (--cc-acc is the light --acc, --cc-hi the dark --acc-text),
  with a faint accent glow in the top corner. The gold chip and the other
  non-brand colours are gone.

## 1.21.4

Ray's feedback on the CORTEX order form (PR #85).

* Brand colours by role ("primary, secondary, etc"): Primary (needed),
  Secondary and Accent (optional), and "+ Add another colour" for up to
  two more (Extra 1, Extra 2). Each role has its own field, five quick-start
  shades and the shade panel. The `colour` field, payload and both emails
  now read "Primary #aabbcc, Secondary #..., Accent #..."
  (studioParseColourRoles / studioFormatColourRoles; a bare hex list still
  parses, in role order). Only the Primary is required (was three colours).
* Shade panel ("click the shade I selected and get that colour spectrum"):
  tapping a picked colour's chip opens nine tints to shades of that hue,
  a saturation/brightness square (drag, tap, or arrow keys; Shift for big
  steps), a native hue slider and a hex box. Hand-written, no new library
  (studioTints, studioHexToHsv, studioHsvToHex in studio-shades.ts).
* The colour preview shows every chosen role together; a missing Secondary
  or Accent falls back to the background tint or the Primary.
* Pay step redesigned ("make it look nicer. that card payment be a card"):
  amount due on top, two option cards side by side (stacked on a phone).
  "Pay by card" is drawn as a bank card (chip, CORTEX wordmark, masked
  number, Visa · Mastercard, amount) in the accent gradient with a
  "Pay R… now" button below; "Bank transfer (EFT)" leads with the CX
  reference and its copy button. Account number behaviour unchanged.
* Pay step after sending. The account number, PayShap ID, Capitec QR and
  both QR codes now come back from /api/studio/order only once the order
  is sent (studioPayAfterSend in the new studio-pay-qr.ts); the /order page
  no longer carries the account number. The bank card lists account name,
  bank, branch code, account number, amount and the CX reference, each with
  its own copy button. Without STUDIO_BANK_ACCOUNT it still says "Our team
  emails you the account number" and shows no bank QR.
* QR codes, SVG drawn on the server with the new dependency `qrcode`:
  "Scan to copy bank details" (plain text: account name, bank, branch,
  account number, amount, CX reference; studioBankQrText; only with
  STUDIO_BANK_ACCOUNT) and "Scan to pay by card" (this order's PayFast
  card link, studioPayHref; only when PayFast is set up). The bank QR is
  not scan-to-pay: no bank QR every South African bank app reads exists
  yet, and SnapScan/Zapper need a merchant sign-up.
* New optional env vars (server only):
  * `STUDIO_PAYSHAP_ID`: a PayShap ShapID such as `0820000000@capitecbank`.
    When set, the bank card leads with "Pay instantly with PayShap from any
    bank app", the ID with a copy button and "Use reference CX-…".
  * `STUDIO_CAPITEC_QR_URL`: an https (or site-relative) image URL of
    Capitec's Pay Me QR. When set, it shows labelled "Capitec customers:
    scan with the Capitec app".

## 1.21.3

* Favicon: CORTEX gets its own mark instead of base_sdk's generated letter
  tile (which drew an "R" from the domain). A "C" in the wordmark's face
  (Big Shoulders Display 800, #F2F1ED on #17161B) with the wordmark's
  square (#F2818F), registered as `icon` in hosting-site-metadata.ts:
  public/studio/brand/c-mark.png (512px, also the Apple touch icon) and
  its source c-mark.svg. No other brand's mark is touched.

## 1.21.2

Ray's review of the CORTEX order form (draft PR #85).

* No "I'd like an online shop too" / "I'd like an app too" boxes or their
  note: they did not change the price and read as a promise. Gone from the
  form, the payload (wantShop, wantApp, the app questions) and both emails.
* Domain: no registrar names. "Where your domain is registered" is now a
  plain free-text "Who manages your domain (optional)" (domainManager).
* Domain: one box, checked as the client types (debounced 600 ms) on the
  server through the rdap.org RDAP bootstrap, with "Available", "Already
  registered" or "Couldn't check" beside it. .co.za is not in the IANA RDAP
  bootstrap, so a .co.za name is "Already registered" when it has
  nameservers and otherwise "Couldn't check"; we never say "Available"
  unless a registry did. A registered (or unchecked) name asks "I already
  own this domain". A failed lookup never blocks sending.
* Currency: no currency toggle (footer, prices section or header pill);
  prices are in rand only, with one plain rate line in the footer.
* The form is three stages: Details (package, add-ons, business, contact),
  Review (summary, and "I accept the terms" linking /terms), and Pay (the
  PayFast and bank-transfer step with the CX reference). Pay opens only once
  the terms are accepted and the order email has gone. Works at 390 px.

## 1.21.1

CORTEX batch 2 (website-service/cortex-requirements-audit.md), and the
gatekeeper notes on 1.20.7's PayFast code.

* Logo add-on asks "new or redesign"; a redesign needs the current logo
  uploaded (form and server).
* No stock-photo add-on or wording: a client with no photos gets
  royalty-free photos at no extra cost.
* Photo quality warning at upload (long edge under 1200 px, or a file under
  60 KB); never blocks. The order email repeats file-size warnings.
* Colour-system preview (roles, a background tint, a text shade and a
  sample page) as soon as three colours are picked.
* Business plan tiers ask the ten plan-intake questions (Starter: 1-3 and
  5-7) instead of the website ones; colours and domain are not asked.
* App upsell: what the app should do; Android, iPhone or both; same brand.
* Order reference CX-XXXX-XXXX from a look-alike-free alphabet with a
  check character; the same reference is the bank reference, PayFast's
  m_payment_id, the ?paid= return and the /status lookup. The check is
  weighted mod 19 (a prime alphabet size), so every single-character
  substitution and every adjacent swap fails it. The pay route rejects a
  reference with a bad shape or check character and sends the cleaned,
  upper-case reference downstream; with no order store yet, it cannot tell
  whether we issued a well-formed one.
* Source line: "You get the app shell repo we clone for you" (Terms "Your
  code", and the hosting section).
* /status: checks a reference and says honestly that live status pages are
  not switched on yet (no order store), never made-up phases.
* /terms page, titled "Terms · CORTEX".
* Money-back guarantee highlighted in yellow-orange on the home page and
  /order, with "first 1,000" emphasised.
* /work: shelves for pitch decks, print, business plans, social packs,
  starter kits and app case studies; real work only, else "Coming soon".
* PayFast: the ITN signature uses values exactly as posted (no trim); the
  ITN must come from PayFast's hosts (www, sandbox, w1w, w2w, resolved at
  check time, x-forwarded-for honoured); amount_gross must equal the amount
  recomputed from the package and add-ons carried in custom_str1/2; a
  validate answer other than VALID gets a non-200 and a warning.
* /order?paid= says "Thanks, we'll confirm once your payment clears", never
  "Payment received".
* The card button POSTs (name and email never in a URL); the email's card
  link carries only ref, package and add-ons.
* WhatsApp (Ray, 9 Nov): every form submits by email only. The order flow
  has no WhatsApp at all (the "Rather talk?" line, the cancel text, the
  Contact term and the phone field labels); the contact section keeps a
  plain "Chat on WhatsApp" link that carries no form data.
* New user-visible brand text is CORTEX in capitals.
## 1.21.0

* Cortex login and register (Ray: every app shell gets its own design for
  register and login). hosting_sdk, the home SDK, installs its own
  `components/custom/site-shell.tsx` over auth_sdk's default (auth_sdk >=
  1.12.0's SiteShell seam, the pattern delivery_sdk uses for Juvo): the
  login, register and forgot-password pages sit inside the Cortex header and
  footer, faces and tokens, with a brand panel beside the card
  (`components/custom/cortex-auth/`: its copy and its CSS, which maps the
  card's shadcn tokens to the studio palette, light and dark). Presentation
  only: auth_sdk's views, actions and fields are untouched, and no studio
  file changes.
* The brand is CORTEX in capitals (Ray, 2026-11-09: "CORTEX NOT Cortex"):
  every visible string - header and footer wordmark, `© <year> CORTEX`,
  page titles and metadata, the auth panel and ledes, the order and brief
  emails, PayFast item name, the own-site portfolio card - says CORTEX.
  Code identifiers and file names stay lowercase. test_cortex_brand.py
  rejects any other casing in visible copy.

## 1.20.7

* Hero follows the currency picker (Ray, 2026-11-09). The hero kicker said
  "Rand prices" whatever the visitor picked; it now reads the shared
  currency context (`StudioHeroCurrency`: "Rand prices" / "Dollar prices").
* Live exchange rates. Prices stay set and charged in rand; the dollar figure
  is the rand amount at a live rate (open.er-api.com, keyless), fetched only
  on the server by `/api/studio/currency` (studio-rates.ts, Next revalidate
  12 hours) with the old fixed R18.50 as the fallback, rounded to whole
  dollars. The same route answers the default currency from the visitor's
  IP country (x-vercel-ip-country: ZA or unknown is rand, else dollars); a
  saved choice wins. One provider carries both the currency and the rate, so
  hero, price rows, the deal, the order stepper and the order email agree.
  The order total posts as the rand charge plus "approx. $N" when dollars
  are shown; the email states the rand amount charged. The picker is also
  in the footer.
* Both forms submit by email (Ray). /order already posted to the SMTP
  route; its WhatsApp fallback button and the route's `whatsapp` field are
  gone, and the messages (SMTP not configured included) say plainly that
  nothing was sent. The home page brief form now posts JSON to the new
  `/api/studio/brief` route (name, email, phone, ticked add-ons), which uses
  the same SMTP config and sender (SMTP_USER / SMTP_PASS) and answers a clear
  503 when SMTP is not configured; no WhatsApp anywhere in either form.
* The logo is not part of the special (Ray). Logo design is an add-on at a
  discounted R350 with the normal R650 struck through, on every package
  (`zar` / `wasZar` on STUDIO_ADDONS; `inBundle` removed), shown through the
  live conversion. Bundle copy, the price row, the brief form, the order
  stepper and summary, the totals and both emails (a server-computed
  "Total charged (ZAR)" line) follow.
* Brand colours shade picker (Ray). No shade picker existed in the studio
  code, so this adds one: studio-shades.ts (a brand name table plus every
  CSS named colour, hex input, five HSL lightness shades lightest to
  darkest) and studio-colour-picker.tsx on the order form's business step.
  Shades sit right-to-left; a pick collapses to a chip that reopens on tap;
  a new field follows each pick, up to five. The step is REQUIRED with at
  least three colours (client step check, final submit check and server
  validation); the hex values go into the order email.
* Pay before leaving (Ray). Once /order is sent, a payment step shows two
  options. Bank transfer: ROKCT INTELLIGENCE (PTY) LTD, Capitec Business,
  branch 470010, the account number from `STUDIO_BANK_ACCOUNT` (server env;
  without it the step says our team emails it), and the order reference as
  the payment reference with a copy button. Card: `/api/studio/pay` works
  the rand total out on the server, signs the PayFast fields (MD5 with the
  passphrase, studio-payfast.ts) and posts them on to PayFast with return,
  cancel and notify URLs; `/api/studio/payfast/notify` checks each ITN's
  signature and merchant, then confirms it with PayFast's validate
  endpoint. Without PayFast settings card shows as "coming soon". Both
  options are in the confirmation email. The old browser-side, unsigned
  NEXT_PUBLIC_PAYFAST_* flow is removed. Env vars on Vercel:
  PAYFAST_MERCHANT_ID, PAYFAST_MERCHANT_KEY, PAYFAST_PASSPHRASE,
  PAYFAST_SANDBOX, STUDIO_BANK_ACCOUNT.
* The deal's normal (struck-through) price is R10,500, was R8,500 (Ray,
  2026-11-09): `STUDIO_DEAL_ZAR.normal`, which the copy, /order and the
  emails all read; the saving shown follows.
* The site's own name is "Cortex" everywhere it said ROKCT / Rokct Hosting:
  header and footer mark, metadata, WhatsApp greetings, order email subject
  and signature, PayFast item name, the own-site portfolio card. The footer
  reads "© <year> Cortex" with no maker credit (client sites keep theirs).
  The legal name ROKCT INTELLIGENCE (PTY) LTD and the ROKCT logo artwork
  descriptions are unchanged.

## 1.20.6

* Portfolio filter fix (Ray, 2026-11-08: "Selected website filter but I
  still see apps"). Under the Website filter a card shows its site alone:
  the apps block is hidden (`showcaseShowsApps`), as it is under Logo. All,
  App and the other services still show a card's apps.

## 1.20.5

* Apps on the portfolio (Ray, 2026-11-07: "Portfolio is missing apps").
  A showcase card may carry `apps`: up to four `{name, repo?, branch?,
  phone, store?}`, each one phone screen from the app's shell repo (branch
  defaults to main) and an optional https store link, never made up. The
  app sits inside its site's card, not as a card of its own; /work draws
  each app's screen and name under the card's line, and a new "App" filter
  chip shows the cards that have one ("app" is in a card's services exactly
  when it has an app). Bad app entries are dropped, never the card.

## 1.20.4

* Brand rename (Ray, 2026-11-02): "ROKCT Studio" becomes plain "Cortex"
  wherever a customer reads it, and the word "studio" leaves customer copy
  (people took it for a photo studio). Page titles ("Cortex", "Order ·
  Cortex", "Our work · Cortex"), meta descriptions, the footer about line,
  the portfolio's own card ("Our own work", tab "Cortex"), the order email
  subject line and default From name ("Cortex <...>"). Code identifiers,
  file names, routes (/api/studio/...) and env vars are unchanged; the
  "Built with ♥ by ROKCT" credit stays.

## 1.20.3

* Domain rules (Ray, 2026-11-06). Only .co.za or .com: .net and .org are
  gone from the Terms (`studio-order.ts`, `studio-copy.ts`) and the form
  note, and a "Yes" domain that does not end in .co.za or .com is refused
  with a plain message. The first year of the domain stays in the deal
  price, then the client pays its yearly renewal. A client who already has
  a domain gets no discount: the deal price stays the same, said in the
  form note and the Terms.
* "No, I need one" now asks for the name the client wants and checks it:
  new `GET /api/studio/domain?name=` (`app/api/studio/domain/route.ts`,
  `studioCheckDomain` in `studio-order.ts`, `studio-domain-dns.ts`). .com
  asks Verisign's public RDAP (404 free, 200 taken). ZACR has no public
  RDAP that answers for .co.za, so a .co.za name with nameservers is taken
  and anything else "Could not check right now". The form shows "Looks
  free", "Already taken, try another" or "Could not check right now", always
  with "The final check happens when we register it."; a failed check never
  blocks the order. The order route checks the name again itself, and both
  emails list the wanted name and the result.

## 1.20.2

* The order form asks "Do you already have a domain name?" (Ray,
  2026-11-05: the form had no way to know). In the "Your business" step,
  `STUDIO_ORDER_DOMAIN` in `studio-order.ts`: "Yes" opens a box for the
  domain and one for where it is registered, so we know where to point it;
  "No, I need one" notes that we suggest names, a standard .co.za, .com,
  .net or .org only, first year in the fee and the yearly renewal paid by
  the client. The answers (`hasDomain`, `domain`, `registrar`) are checked
  on the server (a "Yes" needs a domain that looks like one) and listed in
  both emails the form sends.

## 1.20.1

* Fix the build: the intake form's add-on type is now `StudioIntakeAddon`.
  Two interfaces were both named `StudioAddon` in `studio-copy.ts` (the
  order add-ons from 1.19.0 and the intake add-ons from 1.20.0), so
  TypeScript merged them and the order add-ons failed to compile.

## 1.20.0

* The intake form (Ray, 2026-10-31: the intake "doesn't upsell to app
  development"). Under the ten questions in "How it works" the visitor now
  sends their brief from a form: `StudioIntakeForm` in `studio-client.tsx`,
  every word in `STUDIO_INTAKE_FORM` (`studio-copy.ts`).
* The special stays the website and brand bundle, named at the top of the
  form with its offer and normal price and what it covers (logo and brand,
  four-page website, copy, free lifetime hosting for the first 1,000).
* Two add-ons OUTSIDE the special, each a real checkbox with its label and
  a one-line benefit: "Online shop" and "Mobile app" (Android and iOS apps
  for bookings, ordering or a loyalty card). Either, both or neither can be
  ticked; nothing blocks sending. No price is shown: both are "quoted
  separately, after a short call with our team".
* When one or both are ticked, a polite live note reads "This isn't part
  of the special, but we'll pass it to our team so it can be included.
  They'll quote it for you separately." (plural for both). The same note
  shows on the summary after sending.
* The form is a GET to `wa.me` with the message in a hidden `text` field:
  "Hi ROKCT, I'd like to start my brief for the Website and brand bundle
  (the special)." then, for each add-on, a line under "Add-ons, outside the
  special, for your team to quote separately". It opens WhatsApp in a new
  tab, and the form shows a summary of what was sent with a link to open
  WhatsApp again. Without script it still sends the brief for the special.
* `STUDIO_WHATSAPP_NUMBER` is exported from `studio-copy.ts`.
* test: `tests/test_studio_intake.py`.
## 1.19.0

* The studio /order page reworked (Ray, 2026-11-02). The hero is about
  half its old height and carries a "Forever hosting, free" callout: the
  site stays hosted for as long as it is with us, free for the first 1,000
  businesses.
* An add-on included in the package (logo design in the bundle) shows as
  a fixed line with a tick and "Included", not a checkbox.
* The form is a five-step stepper: package, add-ons, your business,
  contact, review and pay. One step shows at a time with Back and Next, a
  progress rail, and a check of each step's required answers. The review
  step shows the order, the 24-hour first render or full refund promise,
  cancel anytime (keep what is delivered), and the full Terms.
* A live price follows the package and add-ons: a sticky card on desktop,
  a bar at the bottom on mobile. Every figure comes from studio-copy.ts:
  the price rows, the deal, and the new `STUDIO_ADDONS` (logo design,
  included in the bundle; two extra pages; a stock photo set; the figures
  are proposals for Ray). The order email gains "Price shown" and a flag
  per add-on.
* Payment without a backend: `studio-pay.ts` is the only gateway code. On
  the last step the order email goes first, then the browser is sent to
  PayFast with a plain form POST (merchant id and key, amount in rand,
  item name, our reference, return and cancel URLs back to /order, which
  show a thank-you or a cancelled note). No passphrase signature, since
  that needs a server. Settings: `NEXT_PUBLIC_PAYFAST_MERCHANT_ID`,
  `NEXT_PUBLIC_PAYFAST_MERCHANT_KEY`, `NEXT_PUBLIC_PAYFAST_SANDBOX`. With
  no merchant id or key, or a quoted package, the pay button is hidden and
  the order goes by email only. The gateway SDK replaces this one file
  when the backend lands.

## 1.18.0

* The studio order flow (Ray, 2026-11-01). A new page, `/order`, has a
  real form for the intake questions in the studio's own style: what you
  are ordering (the price table's rows), your name, email and WhatsApp
  number, the ten intake answers, logo and photo uploads (pictures or PDF,
  up to 8 files and 4 MB in all, which keeps the request under Vercel's
  4.5 MB function limit), the "online shop / app too" choices with the
  outside-the-special wording, and a terms box. The Terms sit beside the
  form. The home page links to it from "What we ask you" and from Contact.
* `POST /api/studio/order` rate-limits each address (5 per 15 minutes per
  server instance), checks every answer and file again on the server, then
  sends two emails over SMTP through our own mail VPS. No third-party mail
  API is used.
  * The order goes to the orders address with every answer and every file
    attached, and Reply-To set to the client.
  * Once the order has gone, an acknowledgement goes to the client. It
    thanks them, restates what they ordered, and says the first render
    comes within 24 hours of the confirmed brief or they get a full refund.
    It also shows the ten Terms from website-service/offer-and-intake.md
    and says replies and extra files go to the orders address (Reply-To
    is set to it).
* The orders address follows the site's domain (Ray's correction,
  2026-11-01). It is orders@<the host the site is served on, without
  "www.">, worked out for each request, so it moves with the site when
  the site moves to a new domain. A host that can't receive mail
  (*.vercel.app, localhost, an IP address) falls back to orders@rokct.ai,
  so no order is lost. `STUDIO_ORDERS_EMAIL` is an optional override, and
  it wins when set. The /order page shows the same address the route
  sends to.
* Step values (Terms point 6) are an empty slot. `STUDIO_STEP_VALUES_ZAR`
  in `studio-order-config.ts` holds five nulls (marked
  `@studio-step-values-slot`) because Ray has not agreed the split of the
  R8,500 yet. The acknowledgement prints no figure until all five values
  are set.
* Fails gracefully: without `SMTP_USER` and `SMTP_PASS`, the route answers
  503 with a plain message, and the form shows it with a "Send it on
  WhatsApp instead" button that carries the order's gist. The same happens
  for a failed send, a network error or a reply that is not JSON. The route
  always answers JSON and never throws. Logs carry error codes and variable
  names only, never a value.
* New npm dependencies: `nodemailer` ^10.3.1 and the dev dependency
  `@types/nodemailer` ^8.0.2. No Rokct SDK had a mail helper. 10.3.1 is
  past the two SMTP command-injection advisories that npm audit reports
  for nodemailer <= 10.1.3. next-auth declares an optional peer of
  nodemailer ^7.0.7 for its email sign-in provider, which the shell does
  not use, so `npm ls` flags the peer while `npm ci`, `tsc` and
  `next build` all pass. The hosting shell's next refresh adds both
  packages to its package.json and package-lock.json.
* **Needs Vercel environment variables** on the hosting project (names
  only): `SMTP_USER` and `SMTP_PASS` (required, or the form falls back to
  WhatsApp), `SMTP_HOST` (default mail.rokct.ai), `SMTP_PORT` (default
  587, STARTTLS; 465 means TLS), `STUDIO_MAIL_FROM` (default
  "ROKCT Studio <the orders address>") and, optionally,
  `STUDIO_ORDERS_EMAIL`.

## 1.17.1

* The ROKCT logo back in the home row loads its pictures before the
  drawings lift (Ray, 2026-11-01: "logo card in showcase let it
  predownload. the pen highlight shows before it loads and just circle
  empty"). Once the fronts are in, the row fetches and decodes the
  sheet, its no-ring copy and every cut-out for the page's theme while
  the browser is idle (`liftImageUrls` in studio-showcase-lift.tsx lists
  them). A turn waits for those pictures before it adds `lift`, so the
  red pen ring is only drawn over a sheet that is there; on a slow line
  it lifts anyway after 2.5 seconds. Switching theme loads that theme's
  set the first time a card turns.

## 1.17.0

* Award badge on showcase cards (Ray wants Supacharge's "Top 200 · GSE
  2026 Digital Startup Accelerator" milestone on its card). The studio
  writes no site's data: a site declares it in its own
  `.rokct/showcase.json` and the robot copies it into the shell's
  `showcase/` folder like every other field.
* Showcase schema, backward compatible: optional `award`, a string (the
  label, up to 40 characters, and an optional detail after its first
  " · ") or `{"label", "detail"?}` (detail up to 90); both forms read the
  same. A bad award (empty, too long, the wrong type) is dropped and the
  card shows as if it had none; it never skips the card. The built-in
  list carries no award.
* Home row: a small pill under the card's caption (Remixicon award-line,
  the studio's accent-soft and accent-text tokens, so it reads in light
  and dark): the label at rest, the detail joined with " · " once the
  card grows, the label alone on a phone. It is placed in the row's spare
  room (absolute), so the live-site link, the turn chip and the row do not
  move; it fades with the caption while a logo back lifts.
* /work: the whole line ("Top 200 · GSE 2026 Digital Startup
  Accelerator") as a pill under the card's line, above what we made;
  below the picture, so the card's buttons stay where they are.
* Cards without `award` render exactly as before.

## 1.16.0

* Log in and Sign up in the studio header (Ray, 2026-11-01: "sites that
  have auth sdk i think they should get the login signup buttons in
  header", and "we just moving login and signup buttons to injection").
  `StudioHeader` renders base_sdk 1.60.0's `HeaderAuthSlot`: on the bar
  before "WhatsApp us" (a quiet `.hd-login` link and a `btn btn-line
  btn-sm` pill, hidden below 980px with the bar's other buttons; from
  981px to 1099px the pill steps aside so the section links stay on one
  line) and at the
  end of the phone menu (`.mnav` rows; a tap closes the menu). The SDK that
  owns sign-in fills the slot (auth_sdk >= 1.11.0); a shell without it
  shows neither.
* `components/custom/header-auth-slot.tsx` joins `requires`: needs
  base_sdk >= 1.60.0.

## 1.15.0

Ray's studio notes of 2026-11-01:

* The header logo links to `"/"`, the root, on every studio page; it no
  longer points at `#top` ("clicking logo ... should not take us to /#top
  but root. root always show from top anyway").
* One "Our work" on the home page: the hero's collage (Polaris on a
  desktop, Supacharge on a phone, "Built by our team") is gone. It was a
  second "Our work" above the showcase row ("studio seem to have two our
  work"). The showcase cards (#work, after Services) stay where they were.
  The hero's `note` copy and the collage's CSS went with it.
* A card's "Back to the site" now sits where its "See the logo" sits, in
  the same corner ("see logo and back to site in different positions not
  convenient"): the bottom right of a home-row card, the bottom left of a
  `/work` card. It is no longer in the logo side's header. On a phone the
  back chip keeps its words.
* The Polaris and ROKCT cards show their sites in dark mode ("let polaris
  and studio be taken in dark mode"). Their committed pictures under
  `public/studio/work/` were recaptured with Playwright and the dark colour
  scheme (desktop 1440 x 1000 at 1x into 1200 x 833, phone 390 x 800 at 2x
  into 560 x 1149, WebP quality 82, as the shell's site-shots workflow
  takes them). The built-in cards ask the shots route for the `-dark`
  files. Supacharge stays light.
* The portfolio filter covers every product the studio sells ("in
  portfolio add all products we do"): a "Starter kit" service
  (`starter-kit`) joins Website, Logo, Social posts, Business plan, Pitch
  deck and Print, so each entry of STUDIO_SERVICES has a service. A chip
  still shows only while a card names its service, so a product with no
  work to show has no chip ("make the filter not show if it is empty").
* No giant brand name at the bottom of the page (Ray's rule: an oversized
  wordmark there reads as AI-made). The studio has none; the footer keeps
  its small mark and the "© 2026 ROKCT · Built with ♥ by ROKCT" credit. A
  test now holds footer type to 32px at most.
* The page scrollbar is the studio's primary colour: an oxblood thumb
  (`--acc`, #8C1A2D) on paper. On the dark page that oxblood is close to
  invisible on the track (under 3:1), so the thumb takes the dark page's
  accent text colour (#F2818F) instead. Set with `scrollbar-color`, plus
  `::-webkit-scrollbar` for Safari.
* Juvo moved to https://platform.juvo.app/ (repo RokctAI/Juvo-platforms).
  The studio has no Juvo card or link yet; a test checks that any Juvo
  link added later uses the new address and repo.
* Tests: test_studio_fixes.py. test_studio_shots.py and
  test_studio_showcase.py were updated for the hero proofs leaving and for
  the dark fallback pictures.

## 1.14.1

* Studio domain wording (Ray, 2026-11-01 12:39Z: "we do [hold the domain]
  we just wont renew it if not paid. the fee they pay include first year of
  that domain"). The hosting promise, the costs list, the Launch phase and
  the Domain line now say the fee includes the domain's first year, we
  register and hold it, and we renew it each year the renewal is paid. They
  no longer say the client registers it or that we never hold it. The
  included domain is a standard one: .co.za, .com, .net or .org (Ray
  12:40Z: "just standard domains. like .co.za or international at that
  rate"; .com, .net and .org are the international names that renew at
  about that rate).

## 1.14.0

* "Portfolio" in the studio header (Ray, 2026-11-01 11:14Z: "/work should
  be in top menu as portfolio with filters"). It replaces "Our work" and
  opens `/work` from every studio page, marked as the current page there;
  the home row's "All our work" chip and See more card still open it.
* `/work` lists every showcase card with service filters: chips for All
  and each service at least one card names (Website, Logo, Social posts,
  Business plan, Pitch deck, Print), each with its count. Under "Logo" a
  site that also has a logo side turns over to it (base_sdk's FlipCard,
  the row's flip), a logo-only card shows up and a site without one
  leaves; "Website" shows website sides only; "All" shows everything with
  sites on their website side. Cards that stay glide to their new places
  (a FLIP move), leavers fade where they stood, newcomers rise in;
  prefers-reduced-motion gives a short crossfade with no glide or turn. A
  card with a logo side can also be turned by hand (click, Enter, Space)
  until the filter changes. The filter is kept in `?service=` so a view
  can be shared; each card lists what we made under its line, and a polite
  live region says how many cards are shown. Remixicon only.
* Showcase schema, backward compatible: optional `services` (known values
  only, ["website"] when absent) and `logo`
  (`{"branch"?, "light", "dark"?}`, raster pictures on the repo's branch,
  branch defaulting to shots.branch) for a card's own logo side. Logo art
  (`logo` or a known `logo_back`) implies the "logo" service, and a "logo"
  claim with no art is dropped. A card without "website" is logo-only: url
  and shots optional, logo art required. The browser checks a card's logo
  pictures with its shots. The home row draws sites only.
* ShowcaseSite gains `website`, `services` and `logo`; ShowcaseMark (logo
  only) and ShowcaseEntry are new. Tests: test_studio_portfolio_filters.py;
  the older suites' version checks are floors.

## 1.13.0

* New "What you get with ROKCT hosting" section on the studio home
  (`#hosting`, after Prices, with a "Hosting" link in the header). Ray
  approved the list on 2026-11-01 (website-service/year-of-hosting.md) and
  said yes at 11:01Z to three additions, drawn as the "Looked after" group:
  "We reply within 1 working day on WhatsApp", two small text or photo
  edits a month included (more are paid), and a short yearly "what we did
  for your site" message. Six cards on one hairline grid (three across from
  1100px, two from 720px, one on a phone): "What it costs" first in the
  studio's red, then Kept current, Kept safe, Kept online, Kept looking
  right and Looked after, each with a Remixicon glyph, the group name in
  the display face and every line led by how often it happens ("Every
  week", "Every change", "Always", "Every month", "Every year", "1 working
  day"); weekly lines carry the filled tag. The three weekly lines (the
  building-block refresh and the live-site browser and broken-picture
  checks) are marked "From November 2026": they land with the weekly site
  refresh being built in shared-workflows.
* Ray, 11:03Z: the benefits last for as long as the site is hosted with
  us, and leaving is the only limit. The cost card ends on that single
  condition: "All of this lasts for as long as your site is hosted with
  us. If you ever move it elsewhere, it's yours to take, and the weekly
  care stops."
* Only lines that are true today, or start this month, are shown. Not
  claimed: scheduled monthly security updates, leaked-key scanning, uptime
  alerts, backups of form data. No tool, provider or brand is named.
* Every word is in `studio-copy.ts` (`STUDIO_HOSTING_HEAD`,
  `STUDIO_HOSTING_COST`, `STUDIO_HOSTING_GROUPS`); the tokens are the
  studio's own (`.hb*` in `studio.css`), so light and dark follow the page.
  New `tests/test_studio_hosting.py`.

## 1.12.0

* The ROKCT card's logo back floats (Ray approved the prototype "Floating
  Logo Concept" and said "build"). Before, the turned card showed the
  1.11.0 back: the vector sketch sheet and the final mark, still. Now, once
  the card has turned, the card stays the same size and the four sketches
  and the final R lift off the sheet and grow a little in place, spreading
  slightly from the sheet's middle and kept inside the row; while they are
  big the red pen circle is drawn around C, then the tick; turning back,
  they shrink onto the sheet first and the card turns after (`LIFT_BACK`,
  700ms). While they are up the sheet under them fades and shows without
  its red ring, which comes back about half a second after they land; the
  card's caption and its live-site icon hide. The automatic turn does the
  same. Reduced motion: nothing lifts and the sheet shows complete.
* New `studio-showcase-lift.tsx` (`ShowcaseLiftBack`, server component):
  the back is the logo sheet as committed pictures, one per theme, each
  with a copy without the red ring, and every drawing a cut-out picture
  laid exactly on its spot (`LIFT_SHEET`, `LIFT_SKETCHES`, in % of the
  sheet, each with its own grow factor), the pen ring and tick SVG strokes
  over cut-out C. Wide screens show the whole logo page (the brief, the
  four sketches, the final and why it won); phones show the sketch sheet
  beside the final mark and its line. The pictures are installed at
  `public/studio/lift/` (26 webp files, about 750 KB, only fetched when the
  card turns: `loading="lazy"` on a back that renders once the card grows).
* `studio-showcase-client.tsx`: `useTurn` holds each row's turned card and
  lifted drawings; `lift` goes on the card `FLIP_DURATION_MS + 60` after
  the turn (base_sdk's FlipCard turn, so the lift starts as the turn ends);
  `placeLifts` sets each drawing's `--dx` / `--dy` first. The row's stage
  gains invisible room above and below (`--lp`, 120px, negative margins,
  no pointer events) so a lifted drawing is never cut off; the layout does
  not move.
* "See more" counts only the cards shown. Before, the row's last card
  said "All 6 sites, ranked" while 5 rendered when a site's pictures 404ed
  and it dropped out; now the number is the whole list less the row's own
  sites that dropped (`showcaseMoreCount`), and the stand-in's own length
  once it has taken over.
* `studio-sketch.tsx` is no longer drawn on the page; it stays as the
  source the sheet pictures were rendered from.

## 1.11.0

* "Our work" is a row of phones from a ranked list (Ray approved the
  prototype "Phones at rest. Desktop on hover."; then "sites come from a
  list, not hard-coded"). Before, the home page drew three hard-coded
  cases as tabs over full-width flip cards (1.8.0 `StudioWorkTabs`); now
  every site is a phone in one row that drifts left on a wide screen, and
  one card at a time grows into the desktop site at the phones' own
  height (only the width grows). Pointing at, focusing or tapping a card
  grows it too; a grown card with a logo back turns over to it (base_sdk's
  FlipCard, controlled). A Remixicon `external-link-line` icon in each
  card's top-right corner opens the live site in a new tab (`target=_blank`,
  `rel="noopener noreferrer"`); it sits beside the card, so pointing at,
  focusing or clicking it never grows or turns the card. A site is drawn
  only once its phone and desktop pictures have both loaded; if either
  fails the site leaves the row and the row closes up. Reduced motion: no
  drift and no automatic turns; a "Pause the motion" button for everyone.
  On a phone the row is a native swipe row (scroll snap) and a tap grows a
  card to the screen's width. Phone frames are the studio's thin 4px.
  New `studio-showcase-client.tsx` (`StudioShowcaseRow`,
  `StudioShowcaseGrid`, `useShotStatus`).
* The list is the hosting shell's own `showcase/` folder: one
  `<owner>__<repo>.json` per site (`name`, `kind`, `tagline`, `url`,
  `repo`, `rank` 1-10, `shots.branch` / `shots.desktop` / `shots.phone`,
  optional `logo_back`), each picture at
  `https://raw.githubusercontent.com/<repo>/<shots.branch>/<path>`. New
  `studio-showcase.ts` holds the rules (parse, check, order; no imports):
  a file that does not parse, misses a field, has a rank outside 1-10, a
  non-https site, a shots path that leaves the branch or a name that does
  not match its repo is skipped, never thrown; a repo listed twice keeps
  its first file. Order: rank high to low, then name, then repo.
  `logo_back: "rokct"` turns the card to the ROKCT logo back; any other
  value means no flip. New `studio-showcase-load.ts` reads the folder
  server side from `process.cwd()` (the way base_sdk finds a host icon,
  `hostIconExists()`), once, at build time: `/` and `/work` are static.
  When the folder is missing or gives no site, a built-in list stands in
  (ROKCT https://hosting-beta-one.vercel.app, Polaris
  https://polaris-web-nu.vercel.app, Supacharge https://supacharge.school,
  pictures from the studio's own `/studio/shots/` route), so the page is
  never empty. Pictures are plain `<img>`, as everywhere on the studio
  page; no `next/image` config is needed.
* No out-link on the card for the site the visitor is already on (Ray).
  Which card that is comes from config, not a name in code:
  `STUDIO_SITE_REPO`, else base_sdk's site-shots rule (`SITE_SHOTS_REPO`,
  else the repo Vercel built from, `VERCEL_GIT_REPO_OWNER` /
  `VERCEL_GIT_REPO_SLUG`), so renaming the hosting repo needs no change
  (`showcaseOwnRepo`, `markOwnSite`). In the browser a card whose live
  address is the page's own host also drops it (`showcaseIsHost`).
* If every site the folder gave drops in the browser (say each one's
  `latest/` shots are not published yet), the row and `/work` swap to the
  built-in list rather than ending empty, as long as its pictures are
  bundled with the site (root-relative, `showcaseIsLocal`,
  `showcaseRescueList`). When there is nothing left to show, the home
  page's work section hides completely: no empty frame, no "See more" card.
  On `/work` the grid and its count hide, and the way home and the
  WhatsApp button stay (`showcasePhase`, `StudioShowcaseScope`,
  `StudioShowcaseSection`).
* The home row shows the top 6 (`SHOWCASE_HOME_COUNT`), then a "See more"
  card to the new `/work` page (new `app/work/page.tsx` and
  `studio-work.tsx`): every site, ranked, as a grid, each a proof panel
  with the desktop shot and the phone over its corner (the same picture
  rule), the corner link, the number, name, kind and line; light and
  dark. The header's section links point back at the home page there
  (`StudioHeader base="/"`), and the footer is shared (`StudioFooter`).
* The ROKCT back on the row is the 1.10.0 logo back cut to the card: the
  same sketch sheet (`StudioSketchSheet`) and the picked mark as a mask in
  the panel's ink, with one line on why it won
  (`STUDIO_MARK_COPY.picked`). 1.8.0's tabs row, its `MarkBack` /
  `WorkBack` / `WorkFront` and their CSS are gone. Supacharge's
  logo-process back no longer shows: only `logo_back: "rokct"` flips for
  now (its copy and files stay in `studio-copy.ts` and
  `public/studio/logo/`).
* test: `tests/test_studio_showcase.py` (runs the list rules and the
  loader under node: loading, validation, order, duplicates, the
  fallback; the own site's card without an out-link, with hosting at
  rank 5; the picture rule; the link's target and rel; Remixicon only);
  the tab-row tests in `test_studio_schemes.py` and `test_studio_marks.py`
  follow the row.

## 1.10.0

* The ROKCT card flips to the logo sketches (Ray: "studio showcase can
  flip as it has logo and im seeing polaris and still its not how i
  wanted"; "you know that thing we do with logo where you get 4 logos and
  you choose one, we can even mock a brief for each site"; then, on the
  first render: "I thought of 4 logos all drawn by hand on a plane divided
  by 4 like a cross. Then on the side a selected logo nolonger hand
  drawn"; then "let the drawings be rough like a scratchpad"). Versioned 1.10.0, not 1.9.0, because hardware#55 (open) claims
  1.9.0.
* "Our work" gains a ROKCT card and it leads the row (three tabs: ROKCT,
  Polaris, Supacharge). Its front is the studio's own home page as proofs
  (new `public/studio/work/studio-desktop.webp` and `studio-phone.webp`,
  shot from the composed shell; `studio` now carries the work files in
  `studio-shots.ts`).
* Its back (`MarkBack` in `studio-home.tsx`): the example brief in one
  line, then the hero - one gridded scratchpad page (new
  `studio-sketch.tsx`, new install) split into four by a quick pen cross,
  a rough pen doodle in each quarter: A a condensed wordmark whose O is an
  orbit (a softer lowercase try struck out), B a nose cone with a
  porthole (a literal rocket crossed out), C the ROKCT R (traced over the
  mark's own path, circled and ticked in the accent, "yes!"), D a round
  seal (a square badge struck out). Beside it (below on a phone) the
  picked mark as the clean final vector, at full size and at avatar sizes,
  then why it won. All vector: every line is two or three jittered,
  bowed, overshooting pen passes (generated once with a fixed seed and
  committed as path data), scribbled hatching clipped to the shapes and a
  light noise filter for the pen's edge; notes are in Caveat 500 (new
  `fonts/caveat-500.woff2`, SIL OFL 1.1, `fonts/OFL-caveat.txt`, loaded in
  `studio-fonts.ts` as `--font-st-hand`). Ink is currentColor and the
  paper a token, so the sheet follows light and dark. The card says the
  brief is an example and that A, B and D were sketched for the page.
* The final is the real ROKCT mark, verbatim: `public/studio/logo/
  rokct-r.svg` is RokctAI_frontend `public/images/logo.svg` (identical to
  shared-workflows `.github/assets/logo.svg`), drawn as a CSS mask in the
  panel's ink. New `StudioMarkSet`, `STUDIO_MARK_COPY` and
  `STUDIO_MARKS_ROKCT` in `studio-copy.ts`; `StudioCase` gains `marks`.
* Polaris comes off the flip: its card no longer turns, and its logo files
  (`polaris-star.svg`, `polaris-p.svg`, `polaris-splash.webp`) left
  `public/studio/logo/`. Supacharge's logo-process back is unchanged.
* Phone frames are thinner everywhere (Ray: "Mobile frames be thinner
  everywhere"): 4px of bezel instead of 10, radius 26/22 so the corners
  stay concentric - the hero and every portfolio card.
* The flip is base_sdk's FlipCard as before: click or tap, Enter / Space,
  Escape to turn back, a crossfade under reduced motion.
* test: `tests/test_studio_marks.py`; `test_studio_schemes.py` follows the
  new back and drops the Polaris star check; `test_studio_shots.py`
  counts the studio's work proofs.

## 1.8.0

* Each case in its own colours (Ray: the "how we design" tabs did not
  show each case's colour scheme). Before, every panel drew with the
  studio's own oxblood tokens and the cases carried no colours at all.
  New `STUDIO_SCHEMES` in `studio-copy.ts`: each brand's colours in light
  and dark, from its own code - Polaris from polaris_sdk 1.8.0
  `polaris-theme.css` (lime on forest), Supacharge from lms_sdk 1.39.0
  `lms-theme.css` (orange #ff6600 on #101010), South River from
  southriver-web `data/theme.json` (#e4333b) with the label's deep red
  and the river blue from its renders, ROKCT from `studio.css`. Each
  panel carries `.cs` and its scheme as `--cl-*` / `--cd-*` properties
  (`studioSchemeVars`); `.cs` re-points the studio tokens, so the panel's
  paper, brief card, rules, type, accent, the mock browser frame, the
  "Picked" badge and the buttons wear the case's colours, and the rest of
  the page keeps the studio's. The tab marker and number take the active
  case's accent, with a colour transition (off under reduced motion).
  Every text pair is AA (4.5:1) in both modes; where the brand pair is
  not (white on Supacharge orange 2.9:1, white on #e4333b 4.3:1) labels
  on the orange are ink and the red fills use the label's deeper #c40019.
* The brief shows the brand's swatches ("Their colours": name and hex),
  and the verdict a "Start a brief like this" WhatsApp button in the
  case's accent.
* The portfolio is one row (Ray: "give it tabs ... so the portfolio
  becomes one row"). New `StudioWorkTabs` in `studio-client.tsx`: a
  tablist over a sideways scroll-snap track of full-width cards, after
  lms_sdk's card deck (native touch and trackpad swipes, `scroll-snap-stop:
  always`, hidden scrollbar, the next card's edge on a phone; arrows and
  the tab keys on a desktop). It moves on every 8 s with a progress bar on
  the active tab, paused while hovered, focused, off screen or the page is
  hidden, never under reduced motion, and stopped for good by a tab, an
  arrow, a swipe or a flip; a Pause / Play button is always there. The
  track is `aria-live="off"` while it runs and "polite" once stopped;
  hidden cards are `inert`. Each card wears its case's scheme.
  `StudioCase` gains `tab`, `sector` and `logo`.
* The portfolio card flips to the logo process (Ray). The card is
  base_sdk's `FlipCard` (>= 1.58.0; the Supacharge tutor card's flip,
  moved to base), `layout="stack"`, hover-intent 450 ms, a crossfade under
  reduced motion. The front is the case as it was; the back lists only
  the stages that have real material, from the client's own repos, under
  `public/studio/logo/` (new install). Polaris: versions (the four-point
  star of polaris_sdk 1.7.0, dropped at Ray's word, and the ember P on a
  horizon line), the one chosen (the P) and in use (the app's opening
  screen). Supacharge: the one chosen (the wordmark and the S) and in use
  (the store feature graphic). No sketch exists for either, so none is
  shown; a case with no stage does not flip.
* Needs base_sdk >= 1.58.0 (`components/custom/flip-card.tsx` in
  `requires`).
* test: `tests/test_studio_schemes.py` (schemes, AA in both modes, the
  row's tab and auto-advance rules, the flip, real logo files only);
  `test_studio_shots.py` accepts versions from 1.6.0 up.

## 1.7.0

* The studio home has the "Back to top" button (Ray, 2026-10-31: "every
  app shell need the button to go up"). `studio-home.tsx` mounts base_sdk
  1.56.0's `<BackToTop />` inside the `.st` root, so base's root button
  steps aside on this page.
* The button is the studio's own (Ray, 2026-10-31: the button must not
  look the same on every site; each home SDK sets its own style). New
  `components/custom/landing/hosting-back-to-top.ts` registers a
  `BackToTopConfig` at base_sdk 1.56.0's
  `// @rokct-sdk-back-to-top-style-start` marker, so the studio home and
  every other route of the hosting shell (sign-in, the rPanel) read it:
  a rounded square with the proof sheet's crisp 3px corners and the
  1.5px ink outline of its `.btn`, the ink arrow on the `--bg` paper,
  the `--acc` / `--acc-ink` fill on hover, the `--acc-text` focus ring,
  the sheet's `--shadow` and a quiet 200ms ease. Outside `.st` each value
  falls back to base's shadcn token, so the sign-in page's button is an
  ink arrow on the page ground instead of the yellow-on-white (1.6:1) the
  token default drew there.
* fix: `studio.css`'s `.st button` reset skipped the button
  (`:where(:not([data-back-to-top]))`, same weight for every other
  button). The reset outranked the button's utility classes, so the
  button drew transparent, borderless and in plain text colour (a bare
  white arrow over the Starter price card in dark mode at 390). The
  `--back-to-top-*` mapping in `studio.css` gives way to the registered
  style.
* Needs base_sdk >= 1.56.0. The hosting block's `requires` lists
  `components/custom/back-to-top.tsx`, `landing/back-to-top-style.ts` and
  `landing/back-to-top.ts`.
* test: `tests/test_studio_back_to_top.py`.

## 1.6.0

* Live site shots (Ray, 2026-10-31: the studio's pictures of each client
  site come automatically from that site's latest good build). Each shell
  repo's "Site shots" workflow photographs its own first screen after a
  health gate and commits the set to its `site-shots` branch; base_sdk
  1.55.0 serves it from the site itself at `/site-shots/`. The studio asks
  each client's live site through the new static route
  `app/studio/shots/[site]/[file]/route.ts` (regenerated at most hourly).
  The manifest must name the client's repo, and each image must be a WebP
  of the listed size, length and SHA-256. A failed regeneration throws, so
  the last good picture stays. Before the first good one (at build), and
  always for a site with no known address, the route serves the committed
  picture under `public/studio/`.
* Only the picked option of each "How we design" case and the "Our work"
  and hero proofs are live. Options A and B stay fixed. The live proofs
  follow the page's theme (`.th-l` / `.th-d`, as the options already did).
* The sites are in `components/custom/studio/studio-shots.ts`
  (`STUDIO_SHOT_SITES`). Supacharge reads from https://supacharge.school.
  Polaris, South River and the studio itself have no address set yet:
  Polaris's public address is not recorded anywhere (its main serves the
  v3 landing since polaris_sdk 1.8.0); southriver-web main has no home
  page; the hosting shell has no domain. Set `STUDIO_SHOTS_ORIGIN_<SITE>` (`POLARIS`, `SUPACHARGE`,
  `SOUTHRIVER`, `STUDIO`) on a deployment to set an address, or `off` to
  turn a site's live pictures off.
* `StudioCase` gains `site`. `DeskProof` and `PhoneProof` take a `site`
  instead of a `src`.
* Needs base_sdk >= 1.55.0. The manifest's `requires` now lists base's
  `components/custom/landing/site-shots.ts` and the site credit files
  (base_sdk >= 1.54.0) the footer has drawn since 1.5.1.
* test: `tests/test_studio_shots.py`. The stray
  `tests/__pycache__/*.pyc` is gone and `__pycache__/` is ignored.

## 1.5.2

* "How we design" (Ray's review): every option A, B and C is one of our
  own finished proposals in the client's identity. No option is a bare
  shell, a near-duplicate or a frame caught mid-animation, and each
  caption names its direction's idea (see 1.5.0 for the four cases). The
  footnote says every option is a working page our team built and
  rendered.
* The hero and "Our work" proofs show Polaris v3 and Supacharge with its
  milestone pill folded.
* The footer's copyright names the studio as its brand is set: the studio
  passes `siteName={STUDIO_FOOTER.siteName}` ("ROKCT") to `SiteCredit`,
  because the host's `PLATFORM_NAME` is "Rokct". The line reads "© 2026
  ROKCT · Built with ♥ by ROKCT · Prices in US dollars, shown in rand at
  R18.50". The footer test follows.

## 1.5.1

* The studio footer's fine line reads `© <year> <site name> · Built with ♥
  by ROKCT · Prices in US dollars, shown in rand at R18.50` (Ray,
  2026-10-31: "all site will be copyright sitename then built with love
  (as heart) by ROKCT") instead of "© 2026 ROKCT INTELLIGENCE (PTY) LTD ·
  ...". The copyright and credit are base_sdk 1.54.0's `SiteCredit`
  (`@/components/custom/site-credit`): the site's name is the host's
  `PLATFORM_NAME`, the year the current one, the heart a `role="img"`
  named "love", in the studio's own `.fine` type and middle dot.
  `STUDIO_FOOTER.legal` becomes `STUDIO_FOOTER.prices` (the note alone).
  Needs base_sdk >= 1.54.0.
* test: `tests/test_studio_footer.py`, the first tests for this half.

## 1.5.0

* The studio home gains a "How we design" section (`#design`), between
  the work and the prices, built after Ray's note that the site renders
  could show the design process "as options", the way the logo service
  hands over four logos to choose from. A four-step rail (the brief comes
  in, three options, you pick one, we build it) sits over one tab per
  project: Polaris, South River, Supacharge and the studio itself. Each
  tab shows an example brief (client, what they sell, who to, the ask),
  stamped "Example brief" and footnoted as written for the page; options
  A, B and C as proofs, with the picked one in crop marks, an accent ring
  and a "Picked" tag; and one line on why it won.
* Every option is one of our own proposals to the client: a finished
  direction in that client's identity, never a bare shell or template
  page, and never a frame caught mid-animation. Each is a render of a
  working page's first screen, cropped to the top viewport and saved as an
  800 x 500 WebP in light and dark under
  `templates/public/studio/process/`, installed to `public/studio/process/`
  (a new install entry). The picked option is always the site that was
  built.
  * Polaris: calculator first (v1), an itemised statement, and product
    first (v3, picked).
  * South River: range first (the first round), the river-blue poster, and
    the label-red poster (picked).
  * Supacharge: session first, a type poster ("Taught twice."), and
    outcome first (the live site, picked; its milestone pill shown folded).
  * ROKCT: offer first (v1), editorial (v2), and the proof sheet (v3,
    picked).
* The "Our work" and hero proofs show the current sites: Polaris v3
  instead of a v2 frame caught mid-way through its rotating headline, and
  Supacharge with its milestone pill in the folded state a still image
  should show. The Polaris case copy and alt text describe the v3 first
  screen.
* The tabs are `StudioDesignTabs` in `studio-client.tsx`: a WAI-ARIA
  tablist (arrow keys, Home and End) over server-rendered panels, so the
  first case reads without script. The copy is in `studio-copy.ts`
  (`STUDIO_DESIGN_*`), the layout in `studio.css` (`.dz-*`, `.brief`,
  `.opt`, `.verdict`). On a phone the tabs sit two by two and the picked
  option leads, full width, above the other two.
* No price changed.

## 1.4.0

* `/` is now the ROKCT studio home ("Your brand, taken seriously."), built
  from the v3 design Ray approved on 2026-10-31 ("build").
  `templates/app/page.tsx` renders it instead of redirecting to
  `/landing`; the control-site plans storefront stays at base_sdk's
  composed `/landing`. The page ships as installs under
  `components/custom/studio/`: `studio-home.tsx` (server component: the
  hero, six services with their prices, two portfolio proofs, the price
  table, the five phases with a sample status page and the refund rule,
  the ten intake questions, the WhatsApp contact block and the footer),
  `studio-client.tsx` (the currency every price reads, the header's
  scroll rule, theme switch, currency pill and phone menu, and the
  copy-the-number button), `studio-copy.ts` (every word and price on the
  page) and `studio.css` (light and dark tokens and the layout, scoped to
  `.st`; dark follows the shell's next-themes class; all motion off under
  `prefers-reduced-motion`).
* Three faces through `next/font`, loaded in `studio-fonts.ts`:
  Newsreader for running text and Hanken Grotesk for labels from
  `next/font/google`, and Big Shoulders Display for titles and figures from
  `next/font/local`, shipped as its four OFL woff2 weights under
  `components/custom/studio/fonts/` with the licence beside it, because
  `next/font/google` only carries the newer optical-size Big Shoulders
  family, whose widths differ from the Display cut.
* The website and brand bundle carries Ray's advert deal (Ray 2026-10-30,
  `website-service/offer-and-intake.md`): R8,500 is the normal price,
  shown struck through, and R2,500 is the offer price, with the R6,000
  saving beside it and free lifetime hosting for the first 1,000
  businesses. The deal shows in both the services ledger and the price
  table. It is set in rand. Outside South Africa the rule is Ray's "dollar
  is fine for outsiders": each rand figure is converted once at the fixed
  R18.50 = $1 and rounded to whole dollars ($459 struck through, $135),
  and the saving is normal minus offer in the shown currency ($324), so
  the three figures always add up. The earlier $700, $499 and
  R2,500-in-dollars figures are superseded.
* Every other price is set in US dollars and shown in rand first at the
  same fixed R18.50 = $1 (no live rate), with the other currency beside
  each figure: business plans $100, $250 and $500 (Ray approved). The
  starter kit, pitch decks, design and print, and social post packs are
  priced on WhatsApp; the starter kit's proposed $120 is not confirmed.
  A ZAR/USD switch in the header and above the price table changes every
  price at once; the choice is kept in localStorage, wrapped in try/catch.
* Contact copy says the team replies in office hours, with no times.
* It replaces the website-service landing (`components/custom/website-service/`)
  that this version carried while it was still a draft; that landing was
  never released, so nothing composed ever installed it.
* WhatsApp is +27 15 000 6069 throughout, with a prefilled message per
  service.
* The portfolio proofs (Polaris and Supacharge, desktop and phone) are
  WebP files under `templates/public/studio/work/`, installed to
  `public/studio/work/`.
* The manifest declares `next-themes` ^0.4.6, the version the hosting
  shell already pins, because the theme switch calls `useTheme()`.

## 1.3.1

* fix(icons): the rpanel pages, nav, server header, status badge and toast
  import their icons from `@remixicon/react` instead of lucide-react and
  @radix-ui/react-icons. The seven injected nav entries name the `Ri*`
  components. The manifest declares `@remixicon/react` ^4.6.0 in place of
  lucide-react.

## 1.3.0

* The frappe half joins: `hosting/frappe` now carries the rPanel hosting
  backend, moved from RokctAI/rPanel's `rpanel/hosting` module (Ray,
  2026-09-26: "it belong there. hosting and rpanel become app shell repos" /
  "one for frappe another for nexxtjs"). It has a `manifest.json`
  (module `Hosting`, version 1.3.0) declaring the scheduler events, the
  `update-ecosystem` bench command, the Workspace fixture filter and the
  Python dependencies; the 21 doctypes under `doctype/`; the server managers,
  reports and tasks under `src/`; and the former `rpanel/tests/` under
  `tests/`. Module paths use `{app_name}.hosting.…`, which resolves to
  `rpanel.hosting.…` in the rPanel shell. See `hosting/frappe/README.md`.
* The Next.js half is unchanged. The version moves so both halves of the SDK
  share one version.

## 1.2.0

* The rpanel control pages now compose into the HOSTING web app shell, not
  RokctAI_frontend (Ray, 2026-09-26: "rokctai_frontend loses hosting sdk.
  hosting web app shell gets it"). The `app_type.rokctapp` block is removed;
  its installs move into `app_type.hosting`, beside the storefront, and the
  templates move from `templates/rokctapp/` to `templates/rpanel/` (the old
  folder was named after a persona this SDK no longer declares).
* What the hosting shell lacked for those pages ships with them:
  * `app/services/control/base.ts` - `ControlBaseService` and
    `routeControlCmd` (the `control:rpanel.*` cmd routing), the same surface
    as RokctAI_frontend's host-owned copy but built on base_sdk's
    `platformCall` pinned to the control site, because the shell has no
    `app/lib/gateway-rpc.ts` and its `getControlClient()` returns a
    `{ app, call }` adapter rather than a FrappeApp;
  * `app/handson/control/rpanel/layout.tsx` - the frame: signed-out visitors
    go to `/login` (auth_sdk's middleware already gates `/handson/*`), users
    without a hosting role (`Hosting Client`, `System Manager`,
    `Administrator`) get an access-restricted page, everyone else the nav and
    the toaster;
  * `components/custom/nav/rpanel-nav.tsx` - the nav, carrying the
    `// @rokct-sdk-control-nav-start` marker the seven Hosting entries are
    injected at (they targeted rokctapp's `app/handson/layout.tsx` before);
    `components/custom/rpanel/roles.ts` holds `HOSTING_ROLES`;
  * `components/ui/toast.tsx`, `components/ui/use-toast.ts` (copied from
    RokctAI_frontend) and `components/custom/rpanel/rpanel-toaster.tsx`, so
    the pages' `useToast()` calls render; `@radix-ui/react-toast` is added to
    the dependencies.
* Page fixes the hosting shell's type-check surfaced (the same code fails
  `tsc` in RokctAI_frontend too):
  * the backups and cron pages read `success`/`websites` straight off
    `getClientWebsites()`, which wraps the rpanel reply in `{ message }`, so
    their website pickers never filled; they now unwrap `message` first;
  * the website page rendered `<RPanelNav />` twice with its import commented
    out; those elements go (the rpanel layout draws the nav);
  * the website logs page drops its unused `getControlClient` import (a
    server module pulled into a client page).
* The manifest's `about` and `app_type` notes are rewritten for the new home.
* `install.py` is unchanged.

## 1.1.0

* The rpanel control panel moves here from RokctAI_frontend (Ray,
  2026-09-26 20:22Z: "everything rpanel/hosting from frontend need to move
  to that hosting/nextjs/"). A new `app_type.rokctapp` block installs, into a
  host whose `.rokct/config/app_type` reads `rokctapp`:
  * `app/handson/control/rpanel/**` - the Hosting dashboard, websites
    (and a website's files and logs), databases, emails, FTP, backups and
    cron pages;
  * `app/actions/handson/control/rpanel/**` - their server actions;
  * `app/services/control/rpanel/**` - the control-plane services
    (extending the host's `app/services/control/base.ts`);
  * `components/custom/rpanel/**` - the server-info header, stat card and
    status badge.
  The templates live under `templates/rokctapp/` at their host paths, so
  `strip_unused_role_folders()` drops them from a hosting-shell cache. The
  seven Hosting sidebar entries are injected at the host's
  `// @rokct-sdk-control-nav-start` marker in `app/handson/layout.tsx`.
  The files are byte-identical to RokctAI_frontend at #183's head.
* The storefront moves from the top level into `app_type.hosting`, unchanged
  (same templates, integrations and requires). The hosting shell's marker
  reads `hosting`, so its compose is identical; a rokctapp host no longer
  receives the storefront's `app/page.tsx` or landing sections.
* `manage-email.ts` and `manage-ftp.ts` re-synced to #183's head after its
  review fix (4f72250): a `success: false` reply from rpanel is now treated as
  a failure. The manifest's `about` now says the SDK also carries the rpanel
  control pages for rokctapp hosts.
* `install.py` is unchanged.

## 1.0.1

* `hosting-header-menu.ts` declares `brand: { logo: "none" }` (base_sdk
  1.21.0's `HeaderMenu.brand`): the home SDK declares whether the header
  shows a logo (Ray, 2026-09-09), and hosting has no icon yet, so the header
  draws no image and the wordmark alone is the logo. `wordmark` stays at its
  default.
* base_sdk floor raised to 1.21.0, the version that added the field; against
  an older base the compose fails to type-check. `install.py` is unchanged.

## 1.0.0

* First release: the Next.js half of the hosting product, the home SDK of
  the hosting shell (RokctAI/hosting). Ray, 2026-09-09: hosting is "a
  seperate frontend for rokctapp, but it points to control site. just
  hosting focused and filter subscriptions to show only hosting related";
  rokctapp's own storefront filters those same plans out (agent_sdk 1.10.0).
  hosting/docs/spec.md keeps rpanel a standalone product, so this SDK is a
  storefront on the control site and nothing more.
  * `templates/app/page.tsx` owns `/` the way lms_sdk's does for Supacharge:
    every visitor is redirected to base_sdk's composed landing at `/landing`
    (there is no signed-in home to send anyone to).
  * `components/custom/landing/hosting-plans-query.ts` registers at
    `// @rokct-sdk-plans-query-start`: `LANDING_CONFIG.plansQuery` with one
    filter laid over its payload, `["plan_category", "=", "Hosting"]`, the
    inclusive mirror of agent_sdk's `agent-plans-query.ts`. No plan id or
    name is in the filter; the category is the one the plan fixtures spell.
  * `hosting-hero-copy.ts` (`// @rokct-sdk-hero-copy-start`) and
    `hosting-hero-form.tsx` (`// @rokct-sdk-hero-form-start`): the headline
    cycles the three things every plan is sized by - website deployments,
    managed databases, NVMe storage - and the body is two calls to action
    with no input, the sign-up and the pricing section, since the base hero
    draws no call to action without a registered body.
  * `hosting-features-section.tsx` and `hosting-pricing-section.tsx`
    (`// @rokct-sdk-page-sections-start`, copy in
    `landing/hosting-page-sections.ts`): what the plans include, one card
    per inclusion from the plan fixtures, and the live plan rows the control
    site returns (name, price, term, trial, feature lines, a sign-up button
    per plan). The pricing section declares `meta.renders` over the
    prefetched rows so it and its Pricing nav stop drop together when there
    are none.
  * `hosting-header-menu.ts` (`// @rokct-sdk-header-menu-start`): two
    anchors, `features` and `pricing`, resolved against the page's live nav.
    No groups; no actions, because base's header already draws Log in and
    Sign up.
  * `hosting-site-metadata.ts` (`// @rokct-sdk-site-metadata-start`): the
    title, tagline, description and keywords, every figure a plan fixture
    fact. It declares its own shape rather than importing base's, as lms
    and agent do, and registers no `icon`, so base_sdk >= 1.17.0's generated
    letter favicon applies.
  * Every word rendered comes from `hosting/frappe/src/fixtures` (the six
    Hosting Subscription Plan records and their Items) or
    `hosting/frappe/README.md`; colours route through the shell's theme
    tokens, never a literal brand colour.
  * base_sdk floor 1.19.0 (the home_sdk composer, protocol #390, and the
    base that shipped with it); auth_sdk composes before this SDK because
    the landing's sign-up and login links are its routes.
