# Cortex's terms and privacy policy

The texts stand in `templates/data/legal/terms.md` and `privacy.md`, beside the rest of Cortex's words, and are installed
into the site's `data/legal/`. They show on `/legal/terms` and `/legal/privacy`. A refresh of the site puts them live, so a
change needs Ray's yes to the exact text first.

Changing one:

1. Copy the text that is live now to `docs/legal-<name>-<its date>.md`, unchanged: an order keeps the terms of its day.
2. Change the text, and its date in the first line.
3. The order form and the customer's email carry the main points (`studio-order.ts`, `studioOrderTerms`): change them too.
   `tests/test_cortex_legal.py` holds the two together.
4. When it matters to clients we host: email them at least 30 days before. The texts promise that.

Write an email address as `[orders at example.com](email:orders at example.com)`: the page puts it together for people only.

Whoever changes one of these changes the text too: who runs the server or the mailbox, which AI company answers, how long
something is kept, how a client pays, a price rule, the phases and what they are worth.
