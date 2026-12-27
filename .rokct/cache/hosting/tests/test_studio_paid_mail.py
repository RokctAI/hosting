"""hosting_sdk 1.21.10: a VALID, COMPLETE PayFast ITN emails the orders inbox
("Card payment received: <ref>") and the payer ("Payment received, work has
started", Reply-To the orders inbox). The builders run under node's type
stripping; the route's wiring is checked in source."""

import glob
import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest

SDK_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = os.path.join(SDK_ROOT, "templates")
STUDIO = os.path.join(T, "components", "custom", "studio")
ROUTE = os.path.join(T, "app", "api", "studio", "payfast", "notify", "route.ts")
SEND = os.path.join(STUDIO, "studio-order-send.ts")


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def code(p):
    s = re.sub(r"/\*.*?\*/", "", read(p), flags=re.S)
    return re.sub(r"^\s*//.*$", "", s, flags=re.M)


PROBE = r"""
import { buildStudioPaidMails } from './studio-order-mail.ts';
const cfg = { from: 'CORTEX <orders@x.co.za>', ordersEmail: 'orders@x.co.za' };
const m = buildStudioPaidMails({ ref: 'CX-AB12-CD34', amount: '10500.00', nameFirst: 'Thandi', nameLast: '<b>M</b>', email: 'thandi@example.com', pfPaymentId: '1234567' }, cfg);
const blank = buildStudioPaidMails({ ref: 'CX-AB12-CD34', amount: '2500', nameFirst: '', nameLast: '', email: '', pfPaymentId: '' }, cfg);
console.log(JSON.stringify({ m, blank }));
"""


def run_probe():
    node = shutil.which("node")
    if not node:
        raise unittest.SkipTest("node not found")
    with tempfile.TemporaryDirectory() as tmp:
        for src in glob.glob(os.path.join(STUDIO, "studio-*.ts")):
            body = re.sub(r'from "\./(studio-[a-z-]+)";', r'from "./\1.ts";', read(src))
            with open(os.path.join(tmp, os.path.basename(src)), "w", encoding="utf-8") as f:
                f.write(body)
        probe = os.path.join(tmp, "probe.mts")
        with open(probe, "w", encoding="utf-8") as f:
            f.write(PROBE)
        run = subprocess.run([node, "--experimental-strip-types", "--no-warnings", probe], capture_output=True, text=True, timeout=60, cwd=tmp)
    if run.returncode != 0:
        raise AssertionError(run.stderr)
    return json.loads(run.stdout)


class TestPaidMails(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.o = run_probe()

    def test_orders_inbox(self):
        o = self.o["m"]["order"]
        self.assertEqual(o["to"], "orders@x.co.za")
        self.assertEqual(o["subject"], "Card payment received: CX-AB12-CD34")
        for s in ("CX-AB12-CD34", "R10,500.00 (ZAR)", "Thandi <b>M</b>", "thandi@example.com", "1234567"):
            self.assertIn(s, o["text"])
        self.assertIn("1234567", o["html"])
        self.assertNotIn("<b>M</b>", o["html"])
        self.assertIn("&lt;b&gt;M&lt;/b&gt;", o["html"])

    def test_customer(self):
        a = self.o["m"]["ack"]
        self.assertEqual(a["to"], "thandi@example.com")
        self.assertEqual(a["replyTo"], "orders@x.co.za")
        self.assertEqual(a["subject"], "Payment received, work has started")
        for body in (a["text"], a["html"]):
            self.assertIn("Thank you", body)
            self.assertIn("R10,500.00 (ZAR)", body)
            self.assertIn("CX-AB12-CD34", body)
            self.assertIn("24-hour turnaround starts now", body)
            self.assertIn("orders@x.co.za", body)
        self.assertIn("Your brand, taken seriously.", a["html"])
        self.assertIn("Georgia", a["html"])

    def test_blank_payer(self):
        b = self.o["blank"]
        self.assertEqual(b["ack"]["to"], "")
        self.assertIn("Not given", b["order"]["text"])
        self.assertIn("R2,500.00 (ZAR)", b["order"]["text"])


class TestNotifyWiring(unittest.TestCase):
    def test_only_after_valid_complete(self):
        r = code(ROUTE)
        call = r.index('if (status === "COMPLETE" && !(await studioSendPaid(request, get, ref))) return')
        self.assertEqual(r.count("studioSendPaid("), 2)  # definition and the one call
        self.assertGreater(call, r.index("if (!confirmed)"))
        self.assertGreater(call, r.index("studioItnAmountOk(fields)"))
        self.assertGreater(call, r.index("studioPayfastIpAllowed("))
        self.assertLess(call, r.index('return new Response("ok", { status: 200 })'))
        self.assertEqual(r.count("buildStudioPaidMails("), 1)
        self.assertEqual(r.count("sendStudioPaidMails("), 1)

    def test_a_failed_send_logs_the_ref_only(self):
        r = code(ROUTE)
        fn = r[r.index("async function studioSendPaid"):r.index("export const runtime")]
        self.assertIn("try {", fn)
        self.assertIn("} catch {", fn)
        for w in re.findall(r"console\.\w+\(([^;]*)\);", fn):
            self.assertNotRegex(re.sub(r"\"[^\"]*\"", "", w), r"cfg|pass|user|html|text|mails|email")

    def test_send_never_logs_bodies(self):
        s = code(SEND)
        fn = s[s.index("export async function sendStudioPaidMails"):]
        self.assertNotIn("console.", fn)


ROUTE_PROBE = r"""
import { POST } from "./route.ts";

const OURS = "orders@x.co.za";
const PAYER = "buyer@x.co.za";
const g = globalThis;
g.mails = []; g.tried = []; g.logs = [];
g.refuses = () => false;
g.fetch = async () => new Response("VALID");
for (const k of ["info", "warn", "error"]) console[k] = (...a) => g.logs.push(JSON.stringify(a));

const ENV = { STUDIO_ORDERS_EMAIL: OURS, STUDIO_MAIL_FROM: "CORTEX <orders@x.co.za>", SMTP_USER: "mailer@x.co.za", SMTP_PASS: "made-up" };
function setEnv(on) {
  for (const k of Object.keys(ENV)) {
    if (on) process.env[k] = ENV[k];
    else delete process.env[k];
  }
}

function form(pf, status) {
  return new URLSearchParams({ merchant_id: "10000100", m_payment_id: "CX-AB12-CD34", pf_payment_id: pf, payment_status: status, amount_gross: "10500.00", name_first: "Thandi", name_last: "Test", email_address: PAYER }).toString();
}
async function post(pf, status = "COMPLETE") {
  const req = new Request("https://studio.x.co.za/api/studio/payfast/notify", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: form(pf, status) });
  return (await POST(req)).status;
}
async function step(fn) {
  const m0 = g.mails.length, t0 = g.tried.length, l0 = g.logs.length;
  const status = await fn();
  return { status, got: g.mails.slice(m0), tried: g.tried.slice(t0), logs: g.logs.slice(l0) };
}

const out = {};
setEnv(true);
out.a = await step(() => post("1001"));
g.refuses = (to) => to === OURS;
out.b1 = await step(() => post("1002"));
g.refuses = () => false;
out.b2 = await step(() => post("1002"));
g.refuses = (to) => to === PAYER;
out.c1 = await step(() => post("1003"));
g.refuses = () => false;
out.c2 = await step(() => post("1003"));
out.d = await step(() => Promise.all([post("1004"), post("1004")]));
out.e = await step(() => post("1004"));
out.f = await step(() => post("1005", "CANCELLED"));
setEnv(false);
out.g = await step(() => post("1006"));
process.stdout.write("RESULT " + JSON.stringify(out) + "\n");
"""

PAYFAST_STANDIN = """
export function studioPayfastConfig() {
  return { enabled: true, merchantId: "10000100", merchantKey: "made-up", passphrase: "", sandbox: true, action: "", validateUrl: "https://payfast.example/validate" };
}
export function studioItnSourceIp() { return "127.0.0.1"; }
export async function studioDnsResolve(host) { return []; }
export async function studioPayfastIpAllowed() { return true; }
export function studioPayfastItnValid() { return true; }
export function studioItnAmountOk() { return true; }
"""

NODEMAILER_STANDIN = """
export default {
  createTransport(opts) {
    return {
      async sendMail(m) {
        globalThis.tried.push(m.to);
        if (globalThis.refuses?.(m.to)) throw Object.assign(new Error("refused"), { code: "ECONNECTION" });
        globalThis.mails.push(m.to);
      },
      close() {},
    };
  },
};
"""


def run_route_probe():
    node = shutil.which("node")
    if not node:
        raise unittest.SkipTest("node not found")
    with tempfile.TemporaryDirectory() as tmp:
        for src in glob.glob(os.path.join(STUDIO, "studio-*.ts")):
            body = re.sub(r'from "\./(studio-[a-z-]+)";', r'from "./\1.ts";', read(src))
            body = body.replace('import nodemailer from "nodemailer";', 'import nodemailer from "./nodemailer.ts";')
            with open(os.path.join(tmp, os.path.basename(src)), "w", encoding="utf-8") as f:
                f.write(body)
        with open(os.path.join(tmp, "studio-payfast.ts"), "w", encoding="utf-8") as f:
            f.write(PAYFAST_STANDIN)
        with open(os.path.join(tmp, "nodemailer.ts"), "w", encoding="utf-8") as f:
            f.write(NODEMAILER_STANDIN)
        route = re.sub(r'"@/components/custom/studio/(studio-[a-z-]+)"', r'"./\1.ts"', read(ROUTE))
        with open(os.path.join(tmp, "route.ts"), "w", encoding="utf-8") as f:
            f.write(route)
        probe = os.path.join(tmp, "probe.mts")
        with open(probe, "w", encoding="utf-8") as f:
            f.write(ROUTE_PROBE)
        run = subprocess.run([node, "--experimental-strip-types", "--no-warnings", probe], capture_output=True, text=True, timeout=60, cwd=tmp)
    if run.returncode != 0:
        raise AssertionError(run.stderr)
    line = next(l for l in run.stdout.splitlines() if l.startswith("RESULT "))
    return json.loads(line[len("RESULT "):])


OURS = "orders@x.co.za"
PAYER = "buyer@x.co.za"


class TestTheRouteItself(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.r = run_route_probe()

    def test_a_complete_payment_mails_our_inbox_then_the_payer(self):
        self.assertEqual(self.r["a"]["status"], 200)
        self.assertEqual(self.r["a"]["got"], [OURS, PAYER])

    def test_an_unreachable_inbox_gives_503_and_nothing_to_the_payer(self):
        first = self.r["b1"]
        self.assertEqual(first["status"], 503)
        self.assertEqual(first["got"], [])
        self.assertNotIn(PAYER, first["tried"])
        self.assertNotIn(PAYER, " ".join(first["logs"]))
        self.assertIn("CX-AB12-CD34", " ".join(first["logs"]))

    def test_the_same_message_once_the_inbox_works_mails_each_once(self):
        again = self.r["b2"]
        self.assertEqual(again["status"], 200)
        self.assertEqual(again["got"], [OURS, PAYER])

    def test_a_failed_payer_mail_gives_200_and_a_resend_does_not_mail_ours_again(self):
        self.assertEqual(self.r["c1"]["status"], 200)
        self.assertEqual(self.r["c1"]["got"], [OURS])
        self.assertEqual(self.r["c2"]["status"], 200)
        self.assertEqual(self.r["c2"]["got"], [])
        self.assertEqual(self.r["c1"]["got"] + self.r["c2"]["got"], [OURS])

    def test_the_same_message_twice_at_once_mails_each_once(self):
        self.assertEqual(self.r["d"]["status"], [200, 200])
        self.assertEqual(self.r["d"]["got"], [OURS, PAYER])

    def test_a_repeat_after_success_sends_no_more_mail(self):
        self.assertEqual(self.r["e"]["status"], 200)
        self.assertEqual(self.r["e"]["got"], [])

    def test_a_cancelled_payment_sends_no_mail(self):
        self.assertEqual(self.r["f"]["status"], 200)
        self.assertEqual(self.r["f"]["got"], [])
        self.assertEqual(self.r["f"]["tried"], [])

    def test_no_mail_settings_give_503_and_no_mail(self):
        self.assertEqual(self.r["g"]["status"], 503)
        self.assertEqual(self.r["g"]["got"], [])
        self.assertEqual(self.r["g"]["tried"], [])


if __name__ == "__main__":
    unittest.main()
