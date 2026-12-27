# Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
#
# This program is free software: you can redistribute it and/or modify
# it under the terms of the GNU Affero General Public License as published
# by the Free Software Foundation, version 3.
#
# This program is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
# GNU Affero General Public License for more details.
#
# You should have received a copy of the GNU Affero General Public License
# along with this program. If not, see <https://www.gnu.org/licenses/>.

"""Nobody checks that an address typed in the studio's forms is the sender's own (1.33.0, agent queue item 791).

So a stranger could have CORTEX email anybody. These tests run the real routes (order, brief, pay) with a made-up mail
sender and a stranger's words in every field: the mail to the typed address holds none of them, the mail to our team
holds them all, one inbox gets three an hour at most, and no header a visitor can send moves the orders address, the
From line or a link to another website.

Run:  python3 -m unittest discover -s hosting/nextjs/tests
"""

import functools
import glob
import importlib.util
import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATES = os.path.join(HERE, os.pardir, "templates")
STUDIO = os.path.join(TEMPLATES, "components", "custom", "studio")
API = os.path.join(TEMPLATES, "app", "api", "studio")
CORE = os.environ.get("PULSAR_CORE") or os.path.join(HERE, *[os.pardir] * 4, "core", "pulsar")

NAMES = [
    "Thandi", "Thandi M", "  Jan   van der Merwe ", "José Ñandú", "O'Brien", "D\u2019Arcy", "Anne-Marie", "李小龍", "نور", "Zoë\u0308",
    "", "   ", "https://evil.example", "evil.example", "Win R500 now", "<b>Ann</b>", "Ann & Co", "Ann\nBcc: x@y.z", "a" * 40, "a" * 41,
    "𐐷" * 40, "𐐷" * 41, "Ann\u200b", "Ann\u00a0Lee", "Ann\u3000Lee", "Ann\u0085Lee", "Ann\x1cLee", "\ufeffAnn", "call 0820000000", "Ann!", "Ann_Lee",
]

PROBE = r"""
import * as order from './order-route.ts';
import * as brief from './brief-route.ts';
import * as pay from './pay-route.ts';
import { sent, fail } from './nodemailer.ts';
import { STUDIO_ORDER_SERVICES, studioInboxKey, studioMayThank } from './studio-order.ts';
import { studioRequestHost, studioRequestOrigin } from './studio-order-config.ts';
import { studioMailName, buildStudioPaidMails } from './studio-order-mail.ts';
console.warn = console.error = () => {};
globalThis.fetch = async () => { throw new Error('no network in a test'); };
Object.assign(process.env, { SMTP_USER: 'u', SMTP_PASS: 'p', PAYFAST_MERCHANT_ID: '10000100', PAYFAST_MERCHANT_KEY: 'k', STUDIO_BANK_ACCOUNT: '1234567890' });
const LINK = 'STRANGER https://evil.example/win';
let visitor = 0;
// The address Next gives a request behind our web server, and what nginx passes on.
const headers = (more = {}) => ({ host: 'cortexagency.co', 'x-forwarded-proto': 'https', 'x-forwarded-for': `10.0.0.${++visitor}`, ...more });
const URL_ = 'https://localhost:3000/api/studio/';
const good = { service: 'Website and brand bundle', name: 'Thandi M', email: 'thandi@made.example', business: 'Thandi Bakes', sells: 'Cakes', colour: 'Primary #ffa500', terms: 'yes' };
async function ordered(fields, more, files = []) {
  const f = new FormData();
  for (const [k, v] of Object.entries({ ...good, ...fields })) for (const x of [v].flat()) f.append(k, x);
  for (const name of files) f.append('photos', new File([new Uint8Array(70000)], name, { type: 'image/png' }));
  sent.length = 0;
  const res = await order.POST(new Request(URL_ + 'order', { method: 'POST', body: f, headers: headers(more) }));
  return { status: res.status, body: await res.json(), mails: sent.map((m) => ({ ...m, attachments: m.attachments.length })) };
}
async function briefed(fields, more) {
  sent.length = 0;
  const res = await brief.POST(new Request(URL_ + 'brief', { method: 'POST', headers: headers(more), body: JSON.stringify({ name: 'Thandi', email: 'thandi2@made.example', phone: '', addons: [], ...fields }) }));
  return { status: res.status, body: await res.json(), mails: [...sent] };
}
const typed = Object.fromEntries(['name', 'business', 'sells', 'area', 'likes', 'pagesOther', 'siteContact', 'asks', 'notes', 'domainManager', 'total',
  'planCustomers', 'planTrading', 'planProducts', 'planSales', 'planCosts', 'planTeam', 'planFunding'].map((k) => [k, `${LINK} ${k}`]));
const out = {};
out.site = await ordered({ ...typed, email: 'victim1@made.example', pages: ['Home', 'Other'], hasDomain: 'yes', domain: 'evil-example.com', designLogo: 'yes', logoKind: 'new' }, {}, ['STRANGER evil.png']);
out.wanted = await ordered({ ...typed, email: 'victim2@made.example', hasDomain: 'no', wantedDomain: 'evil-example.com' });
out.plan = await ordered({ ...typed, email: 'victim3@made.example', service: STUDIO_ORDER_SERVICES.filter((s) => s.startsWith('Business plan'))[1] });
out.good = await ordered({}, {}, ['a.png', 'b.png']);
out.brief = await briefed({ name: `${LINK} name`, email: 'victim4@made.example', phone: `${LINK} phone`, addons: [LINK], message: LINK });
out.briefGood = await briefed({});
out.header = await ordered({ email: 'victim5@made.example' }, { 'x-forwarded-host': 'evil.example' });
out.briefHeader = await briefed({ email: 'victim6@made.example' }, { 'x-forwarded-host': 'evil.example' });
out.shapes = [];
for (const email of ['Win-now<v@made.example>', 'a@made.example,b', 'v"@made.example']) out.shapes.push((await briefed({ email })).status, (await ordered({ email })).status);
// One inbox, typed in four ways, by four visitors, over both forms.
out.many = [];
for (const [i, email] of ['sipho.d@gmail.com', 'SIPHOD@gmail.com', 'sipho.d+x@googlemail.com', 'siphod+y@gmail.com', 'si.phod@gmail.com'].entries())
  out.many.push(i % 2 ? await briefed({ email }) : await ordered({ email }));
out.keys = ['A.b+c@Made.example', 'a.b@gmail.com', 'ab@googlemail.com'].map(studioInboxKey);
out.hourLater = [studioMayThank('later@made.example', 0), studioMayThank('later@made.example', 1), studioMayThank('later@made.example', 2), studioMayThank('later@made.example', 3), studioMayThank('later@made.example', 3600001)];
fail.next = 1;
out.down = await ordered({ email: 'down@made.example' });
const payPage = async (res) => Object.fromEntries([...(await res.text()).matchAll(/name="(\w+_url)" value="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const link = new URL(/https:\S+\/api\/studio\/pay\S+/.exec(out.good.mails[1].text)[0]);
out.link = link.origin;
out.payGet = await payPage(await pay.GET(new Request(URL_ + 'pay' + link.search, { headers: headers({ 'x-forwarded-host': 'evil.example' }) })));
const pf = new FormData(); for (const [k, v] of link.searchParams) pf.append(k, v);
out.payPost = await payPage(await pay.POST(new Request(URL_ + 'pay', { method: 'POST', body: pf, headers: headers() })));
const from = (h, f = 'https://localhost:3000') => studioRequestOrigin(new Headers(h), f);
out.origins = [from({ host: 'cortexagency.co', 'x-forwarded-proto': 'https' }), from({ host: 'WWW.cortexagency.co' }), from({ host: 'localhost:3000' }, 'http://localhost:3000'),
  from({ host: 'a.co/x' }), from({}), from({ host: 'a.co', 'x-forwarded-proto': 'http' })];
out.host = studioRequestHost(new Headers({ host: 'cortexagency.co', 'x-forwarded-host': 'evil.example' }));
const paid = (nameFirst) => buildStudioPaidMails({ ref: 'CX-1', amount: '1.00', nameFirst, nameLast: LINK, email: 'v@made.example', pfPaymentId: '1' }, { from: 'f@x.co', ordersEmail: 'o@x.co' });
out.paid = [paid(LINK), paid('Thandi')];
out.names = JSON.parse(process.env.NAMES).map(studioMailName);
console.log(JSON.stringify(out));
"""

NODEMAILER = """
export const sent: any[] = [];
export const fail = { next: 0 };
export default { createTransport: () => ({
  sendMail: async (m: any) => { if (fail.next > 0) { fail.next--; throw new Error('down'); } sent.push(m); },
  close() {},
}) };
"""


# The server that keeps an enquiry (studio-enquiry.ts): what it was asked, and what it answers next.
GATEWAY = """
export const asked: any[] = [];
export const server = { answers: [] as any[] };
export async function platformCall(cmd: string, payload: any, options: any) {
  asked.push({ cmd, payload, options: { ...options, request: undefined, visitor: options.visitor && options.request.headers.get('x-forwarded-for') } });
  const answer = server.answers.length ? server.answers.shift() : { saved: true };
  if (answer === 'throws') throw new Error('away');
  return answer;
}
"""


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def in_node(probe_text, **env):
    """What the probe prints last, run beside the real routes and studio files with a made-up mail sender and server."""
    node = shutil.which("node")
    if not node:
        raise unittest.SkipTest("node not found")
    with tempfile.TemporaryDirectory() as tmp:
        files = {os.path.basename(p): read(p) for p in glob.glob(os.path.join(STUDIO, "studio-*.ts"))}
        files |= {f"{name}-route.ts": read(os.path.join(API, name, "route.ts")) for name in ("order", "brief", "pay")}
        files |= {"nodemailer.ts": NODEMAILER, "qrcode.ts": "export default { toString: async () => '', toDataURL: async () => '' };\n",
                  "platform-gateway.ts": GATEWAY}
        for name, body in files.items():
            body = re.sub(r'from "(?:\./|@/components/custom/studio/)(studio-[a-z-]+)";', r'from "./\1.ts";', body)
            body = re.sub(r'from "(?:@/app/services/base/)?(nodemailer|qrcode|platform-gateway)";', r'from "./\1.ts";', body)
            with open(os.path.join(tmp, name), "w", encoding="utf-8") as f:
                f.write(body)
        probe = os.path.join(tmp, "probe.mts")
        with open(probe, "w", encoding="utf-8") as f:
            f.write(probe_text)
        run = subprocess.run([node, "--experimental-strip-types", "--no-warnings", probe], capture_output=True, text=True,
                             timeout=60, cwd=tmp, env=dict(os.environ, **env), check=False)
    if run.returncode != 0:
        raise AssertionError(run.stderr)
    return json.loads(run.stdout.strip().splitlines()[-1])


@functools.cache
def run_probe():
    return in_node(PROBE, NAMES=json.dumps(NAMES))


class TestStrangersWords(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.o = run_probe()

    def pair(self, key):
        got = self.o[key]
        self.assertEqual((got["status"], got["body"]["ok"], got["body"]["ack"], len(got["mails"])), (200, True, True, 2), key)
        return got["mails"]

    def test_the_thank_you_holds_nothing_a_stranger_typed(self):
        for key in ("site", "wanted", "plan", "brief"):
            _ours, theirs = self.pair(key)
            whole = json.dumps(theirs)
            self.assertIn("victim", theirs["to"])
            for word in ("STRANGER", "evil"):
                self.assertNotIn(word, whole, key)
            self.assertEqual(theirs["attachments"] or 0, 0)
            self.assertIn("Hi,\n", theirs["text"])

    def test_our_team_still_gets_every_answer(self):
        ours = self.pair("site")[0]
        self.assertEqual(ours["to"], "orders@cortexagency.co")
        for name in ("name", "business", "sells", "area", "likes", "pagesOther", "siteContact", "asks", "notes", "domainManager"):
            self.assertIn(f"STRANGER https://evil.example/win {name}", ours["text"], name)
        self.assertIn("evil-example.com", ours["text"])
        self.assertIn("STRANGER evil.png", ours["text"])
        self.assertEqual(ours["attachments"], 1)
        plan = self.pair("plan")[0]["text"]
        for name in ("planCustomers", "planProducts", "planSales", "planTrading"):
            self.assertIn(f"win {name}", plan + self.o["plan"]["mails"][0]["html"], name)
        brief = self.pair("brief")[0]["text"]
        self.assertIn("win name", brief)
        self.assertIn("STRANGER", brief[brief.index("Phone:"):])

    def test_a_real_customer_reads_what_matters(self):
        theirs = self.pair("good")[1]
        for part in ("text", "html"):
            for words in ("Thandi M", "Website and brand bundle", "R2,500", "Files we received", "1234567890", "you owe us nothing"):
                self.assertIn(words, theirs[part], words)
        self.assertIn("Files we received: 2", theirs["text"])
        self.assertIn(self.o["good"]["body"]["ref"], theirs["subject"])
        self.assertIn("Hi Thandi,", self.pair("briefGood")[1]["text"])

    def test_one_plain_address_only(self):
        self.assertEqual(set(self.o["shapes"]), {400})

    def test_the_paid_mail_greets_by_a_name_only(self):
        link, name = self.o["paid"]
        self.assertNotIn("evil", link["ack"]["text"] + link["ack"]["html"])
        self.assertIn("evil", link["order"]["text"])
        self.assertIn("Hi Thandi,", name["ack"]["text"])

    def test_names_as_the_server_reads_them(self):
        path = os.path.join(CORE, "pulsar", "mail_text.py")
        if not os.path.exists(path):
            self.skipTest("core is not beside this repo")
        spec = importlib.util.spec_from_file_location("mail_text_of_core", path)
        core = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(core)
        for raw, ours in zip(NAMES, self.o["names"], strict=True):
            self.assertEqual("Hello %s," % ours if ours else "Hello,", core.greeting(raw), repr(raw))
        self.assertEqual(self.o["names"][:4], ["Thandi", "Thandi M", "Jan van der Merwe", "José Ñandú"])


class TestManyToOneInbox(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.o = run_probe()

    def test_three_an_hour_however_it_is_typed(self):
        many = self.o["many"]
        self.assertEqual([m["status"] for m in many], [200] * 5)
        self.assertEqual([m["body"]["ack"] for m in many], [True, True, True, False, False])
        self.assertEqual([len(m["mails"]) for m in many], [2, 2, 2, 1, 1])
        for m in many[3:]:  # our team still has it, and is told
            self.assertTrue(m["mails"][0]["to"].startswith("orders@"))
            self.assertIn("No thank-you email went to this address", m["mails"][0]["text"])
            self.assertIn("No thank-you email went to this address", m["mails"][0]["html"])
        self.assertNotIn("No thank-you", many[0]["mails"][0]["text"])
        self.assertEqual(self.o["keys"], ["a.b@made.example", "ab@gmail.com", "ab@gmail.com"])
        self.assertEqual(self.o["hourLater"], [True, True, True, False, True])

    def test_no_thank_you_when_our_own_email_failed(self):
        self.assertEqual((self.o["down"]["status"], self.o["down"]["mails"]), (502, []))


class TestOurOwnAddress(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.o = run_probe()

    def test_a_visitors_header_moves_nothing(self):
        self.assertEqual(self.o["host"], "cortexagency.co")
        for key in ("header", "briefHeader"):
            for mail in self.o[key]["mails"]:
                self.assertNotIn("evil.example", json.dumps(mail), key)
            self.assertEqual(self.o[key]["mails"][0]["to"], "orders@cortexagency.co")

    def test_links_name_the_site_not_the_machine(self):
        self.assertEqual(self.o["link"], "https://cortexagency.co")
        for got in (self.o["payGet"], self.o["payPost"]):
            self.assertEqual(set(got), {"return_url", "cancel_url", "notify_url"})
            for url in got.values():
                self.assertTrue(url.startswith("https://cortexagency.co/"), url)
        self.assertEqual(self.o["origins"], ["https://cortexagency.co", "https://www.cortexagency.co", "http://localhost:3000",
                                             "https://localhost:3000", "https://localhost:3000", "http://a.co"])

    def test_nothing_reads_that_header(self):
        for root, _dirs, files in os.walk(TEMPLATES):
            for name in files:
                if name.endswith((".ts", ".tsx")):
                    code = re.sub(r"/\*.*?\*/|//[^\n]*", "", read(os.path.join(root, name)), flags=re.S)
                    self.assertNotIn("x-forwarded-host", code.lower(), name)


if __name__ == "__main__":
    unittest.main()
