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

// Keeps a brief or an order as an enquiry in the studio's own business in
// Sticks (hosting_sdk 1.35.0; Ray 2026-12-23: "Cortex use it's sticks
// backend"), beside the emails, never instead of them.
//
// STUDIO_BACKEND_URL names that business's address (https://...). Without it
// nothing is sent anywhere and the forms work as before; it is never guessed
// from another setting, so an enquiry can't land in somebody else's business.
//
// The call is the server's own contact form (Pulsar contact_us): open to a
// visitor who isn't signed in, so this website holds no key to the business.
// The server counts it against the visitor's address, keeps one enquiry for
// one reference however often it is sent, and answers { saved }. Files stay
// with the email. Never throws and never logs what somebody typed.

import { platformCall } from "@/app/services/base/platform-gateway";

export const STUDIO_ENQUIRY_CALL = "frappe.www.contact.send_message";
/** Two tries of five seconds: a visitor waits for the answer. */
const TRIES = 2;
const TIMEOUT_MS = 5000;
/** Below the server's own limit; our email always holds everything. */
const LONGEST_TEXT = 40_000;

/** "off": this site has no business in Sticks. "no": it has, and it did not say that it kept this one. */
export type StudioKept = "off" | "yes" | "no";

export interface StudioEnquiry {
  ref: string;
  subject: string;
  name: string;
  email: string;
  phone: string;
  text: string;
}

/** The origin of the studio's business in Sticks, or null when none is set. */
export function studioBackendUrl(env: Record<string, string | undefined> = process.env): string | null {
  const raw = (env.STUDIO_BACKEND_URL ?? "").trim();
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

export async function keepStudioEnquiry(enquiry: StudioEnquiry, request: Request): Promise<StudioKept> {
  const baseUrl = studioBackendUrl();
  if (!baseUrl) return "off";
  const payload = {
    sender: enquiry.email,
    subject: enquiry.subject,
    message: enquiry.text.slice(0, LONGEST_TEXT),
    full_name: enquiry.name,
    phone: enquiry.phone,
    reference: enquiry.ref,
  };
  for (let i = 0; i < TRIES; i++) {
    try {
      const got = await platformCall<{ saved?: boolean }>(STUDIO_ENQUIRY_CALL, payload, {
        baseUrl,
        request,
        session: null,
        requireAuth: false,
        visitor: true,
        timeout: TIMEOUT_MS,
      });
      if (got) return got.saved === true ? "yes" : "no";
    } catch {
      // counted as no answer, below
    }
  }
  console.error("[studio-enquiry] not kept in Sticks:", enquiry.ref);
  return "no";
}
