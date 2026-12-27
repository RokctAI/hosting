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

"""A brief and an order are kept in the studio's own business in Sticks beside the emails (1.35.0; Ray 2026-12-23: "Cortex
use it's sticks backend"). The real routes run with a made-up mail sender and a made-up server: what the server is
asked, and that nothing a visitor sends is lost when the server or our mail is away.

Run:  python3 -m unittest discover -s hosting/nextjs/tests
"""

import functools
import json
import os
import unittest

from test_studio_mail_strangers import API, STUDIO, in_node, read

PROBE = r"""
import * as order from './order-route.ts';
import * as brief from './brief-route.ts';
import { sent, fail } from './nodemailer.ts';
import { asked, server } from './platform-gateway.ts';
import { studioBackendUrl } from './studio-enquiry.ts';
const logged = [];
console.warn = console.error = (...a) => logged.push(a.join(' '));
globalThis.fetch = async () => { throw new Error('no network in a test'); };
Object.assign(process.env, { SMTP_USER: 'u', SMTP_PASS: 'p' });
let visitor = 0;
const headers = () => ({ host: 'cortexagency.co', 'x-forwarded-proto': 'https', 'x-forwarded-for': `10.1.0.${++visitor}` });
const good = { service: 'Website and brand bundle', name: 'Thandi M', email: 'thandi@made.example', phone: '082 555 0101', business: 'Thandi Bakes', sells: 'Wedding cakes', colour: 'Primary #ffa500', terms: 'yes' };
async function run(post, { answers = [], mailDown = 0 } = {}) {
  sent.length = asked.length = logged.length = 0; server.answers = [...answers]; fail.next = mailDown;
  const res = await post();
  fail.next = 0;
  return { status: res.status, body: await res.json(), mails: sent.map((m) => ({ to: m.to, text: m.text, html: m.html })), asked: [...asked], logged: [...logged] };
}
let n = 0;
const anOrder = (files = [], more = {}) => () => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ ...good, email: `o${++n}@made.example`, ...more })) f.append(k, v);
  for (const name of files) f.append('photos', new File([new Uint8Array(70000)], name, { type: 'image/png' }));
  return order.POST(new Request('https://localhost:3000/api/studio/order', { method: 'POST', body: f, headers: headers() }));
};
const aBrief = (more = {}) => () => brief.POST(new Request('https://localhost:3000/api/studio/brief', { method: 'POST', headers: headers(), body: JSON.stringify({ name: 'Thandi', email: `b${++n}@made.example`, phone: '082 555 0101', addons: [], logo: true, ...more }) }));
const out = { off: { brief: await run(aBrief()), order: await run(anOrder()) } };
process.env.STUDIO_BACKEND_URL = 'https://studio.made.example/';
out.brief = await run(aBrief());
out.order = await run(anOrder(['shop.png']));
out.bot = await run(aBrief({ company_url: 'x' }));
out.wrong = await run(aBrief({ email: 'nobody' }));
out.oneMiss = await run(aBrief(), { answers: [null] });
out.away = { brief: await run(aBrief(), { answers: ['throws', null] }), order: await run(anOrder(), { answers: [null, null] }) };
out.refused = await run(aBrief(), { answers: [{ saved: false }] });
out.noMail = { brief: await run(aBrief(), { mailDown: 1 }), order: await run(anOrder(), { mailDown: 1 }), files: await run(anOrder(['a.png']), { mailDown: 1 }) };
out.nothing = { brief: await run(aBrief(), { mailDown: 1, answers: [null, null] }), order: await run(anOrder(), { mailDown: 1, answers: [null, null] }) };
delete process.env.SMTP_PASS;
out.noLogin = { kept: await run(aBrief()), not: await run(aBrief(), { answers: [null, null] }) };
out.urls = ['https://a.made.example/x?y', 'http://a.made.example', 'a.made.example', '', undefined].map((v) => studioBackendUrl({ STUDIO_BACKEND_URL: v }));
console.log(JSON.stringify(out));
"""
NOT_KEPT = "This one may not be in Sticks"


@functools.cache
def run_probe():
    return in_node(PROBE)


class TestKeptInSticks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.o = run_probe()

    def test_without_the_setting_nothing_is_sent_and_nothing_changes(self):
        for got in self.o["off"].values():
            self.assertEqual((got["status"], got["asked"], len(got["mails"])), (200, [], 2))
            self.assertNotIn("Sticks", json.dumps(got["mails"]))

    def test_a_brief_is_kept_with_who_what_and_its_number(self):
        got = self.o["brief"]
        (call,) = got["asked"]
        sent = call["payload"]
        self.assertEqual(call["cmd"], "frappe.www.contact.send_message")
        self.assertEqual((sent["full_name"], sent["phone"], sent["reference"]), ("Thandi", "082 555 0101", got["body"]["ref"]))
        self.assertEqual(sent["subject"], "Brief " + got["body"]["ref"])
        self.assertIn(sent["message"], got["mails"][0]["text"].replace("\n  ", "\n"))
        self.assertEqual((got["status"], len(got["mails"])), (200, 2))
        self.assertNotIn(NOT_KEPT, json.dumps(got["mails"]))

    def test_an_order_is_kept_with_every_answer_and_says_where_the_files_are(self):
        got = self.o["order"]
        sent = got["asked"][0]["payload"]
        for words in ("Thandi Bakes", "Wedding cakes", "Website and brand bundle", "shop.png", "attached to the order email", "R2,500"):
            self.assertIn(words, sent["message"], words)
        self.assertEqual(sent["subject"], "Order %s: Website and brand bundle" % got["body"]["ref"])

    def test_it_goes_to_that_address_as_the_visitor_with_no_sign_in(self):
        for got in (self.o["brief"], self.o["order"]):
            options = got["asked"][0]["options"]
            self.assertEqual((options["baseUrl"], options["requireAuth"], options["session"]), ("https://studio.made.example", False, None))
            self.assertRegex(options["visitor"], r"^10\.1\.0\.\d+$")

    def test_a_program_or_a_wrong_address_is_not_kept(self):
        self.assertEqual((self.o["bot"]["asked"], self.o["wrong"]["asked"]), ([], []))

    def test_only_a_https_address_counts(self):
        self.assertEqual(self.o["urls"], ["https://a.made.example", None, None, None, None])


class TestNothingIsLost(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.o = run_probe()

    def test_a_second_try_carries_the_same_number(self):
        got = self.o["oneMiss"]
        self.assertEqual(len(got["asked"]), 2)
        self.assertEqual(got["asked"][0]["payload"], got["asked"][1]["payload"])
        self.assertNotIn(NOT_KEPT, json.dumps(got["mails"]))

    def test_sticks_away_the_emails_go_and_our_team_is_told(self):
        for got in (*self.o["away"].values(), self.o["refused"]):
            self.assertEqual((got["status"], got["body"]["ok"], len(got["mails"])), (200, True, 2))
            ours, theirs = got["mails"]
            self.assertIn(NOT_KEPT, ours["text"])
            self.assertIn(NOT_KEPT, ours["html"])
            self.assertIn(got["body"]["ref"], ours["text"])
            self.assertNotIn("Sticks", theirs["text"] + theirs["html"])

    def test_our_mail_away_but_kept_is_not_a_failure_unless_files_would_be_lost(self):
        for key in ("brief", "order"):
            got = self.o["noMail"][key]
            self.assertEqual((got["status"], got["body"]["ok"], got["body"]["ack"], got["mails"]), (200, True, False, []), key)
        self.assertEqual((self.o["noMail"]["files"]["status"], self.o["noMail"]["files"]["body"]["ok"]), (502, False))
        self.assertEqual((self.o["noLogin"]["kept"]["status"], self.o["noLogin"]["kept"]["body"]["ack"]), (200, False))

    def test_both_away_the_visitor_is_told_to_try_again(self):
        self.assertEqual([self.o["nothing"][k]["status"] for k in ("brief", "order")], [502, 502])
        self.assertEqual(self.o["noLogin"]["not"]["status"], 503)

    def test_the_log_holds_nothing_somebody_typed(self):
        log = json.dumps([got["logged"] for got in (*self.o["away"].values(), *self.o["nothing"].values())])
        self.assertIn("not kept in Sticks", log)
        for words in ("Thandi", "made.example", "082"):
            self.assertNotIn(words, log)

    def test_no_page_script_names_the_business(self):
        for name in os.listdir(STUDIO):
            if name.endswith(".tsx"):
                self.assertNotIn("studio-enquiry", read(os.path.join(STUDIO, name)), name)
        for route in ("brief", "order"):
            self.assertIn("keepStudioEnquiry", read(os.path.join(API, route, "route.ts")))


if __name__ == "__main__":
    unittest.main()
