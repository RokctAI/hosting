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

// The portfolio's elements (hosting_sdk 1.31.0, Ray 2026-12-08): "this is
// where we show everything is intentional". The client's product is only
// the vehicle (Foxconn shows off with the iPhone); what we show off is our
// design and engineering, one real element at a time, lifted from the live
// site and taken apart with callouts like a phone launch.
//
// Data: the shell's `portfolio/elements.json`, curated by us, not by the
// sites (Ray: "you will only choose those" if he points at elements):
//
//   { "sites": { "<owner>/<repo>": [Element, ...] },
//     "capabilities": [{ "title", "line", "elements": [Element, ...] }] }
//
// Element = { "title", "image" (https), "w", "h" (the picture's pixels),
//             "callouts": [{ "x", "y" (0..1 on the picture), "side": "L"|"R",
//                            "title", "line" }] }
//
// Rules (Ray): never the same element on two sites, unless the approach or
// the use differs and is worth it; a capability many sites share (sign-in,
// offline first, security) gets its own page instead.

export interface PortfolioCallout {
  x: number;
  y: number;
  side: "L" | "R";
  title: string;
  line: string;
}

export interface PortfolioElement {
  title: string;
  image: string;
  w: number;
  h: number;
  callouts: PortfolioCallout[];
}

export interface PortfolioCapability {
  title: string;
  line: string;
  elements: PortfolioElement[];
}

export interface PortfolioElements {
  /** By site repo ("RokctAI/sticks-web"). */
  sites: Record<string, PortfolioElement[]>;
  capabilities: PortfolioCapability[];
}

export const NO_ELEMENTS: PortfolioElements = { sites: {}, capabilities: [] };

const MAX_CALLOUTS = 6;
const MAX_ELEMENTS = 4;

function text(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.replace(/\s+/g, " ").trim();
  return t && t.length <= max ? t : null;
}

function https(v: unknown): string | null {
  if (typeof v !== "string") return null;
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function unit(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1 ? v : null;
}

function pixels(v: unknown): number | null {
  return typeof v === "number" && Number.isInteger(v) && v > 0 && v <= 8000 ? v : null;
}

export function parseCallout(v: unknown): PortfolioCallout | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const x = unit(o.x);
  const y = unit(o.y);
  const title = text(o.title, 60);
  const line = text(o.line, 160);
  if (x === null || y === null || !title || !line) return null;
  return { x, y, side: o.side === "L" ? "L" : "R", title, line };
}

export function parseElement(v: unknown): PortfolioElement | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const title = text(o.title, 60);
  const image = https(o.image);
  const w = pixels(o.w);
  const h = pixels(o.h);
  if (!title || !image || !w || !h) return null;
  const callouts = (Array.isArray(o.callouts) ? o.callouts : [])
    .map(parseCallout)
    .filter((c): c is PortfolioCallout => c !== null)
    .slice(0, MAX_CALLOUTS);
  return callouts.length ? { title, image, w, h, callouts } : null;
}

function elementList(v: unknown): PortfolioElement[] {
  if (!Array.isArray(v)) return [];
  return v.map(parseElement).filter((e): e is PortfolioElement => e !== null).slice(0, MAX_ELEMENTS);
}

/** Parses elements.json's text; anything wrong is skipped, never thrown. */
export function parseElements(textIn: string | null): PortfolioElements {
  if (!textIn) return NO_ELEMENTS;
  let raw: unknown;
  try {
    raw = JSON.parse(textIn);
  } catch {
    return NO_ELEMENTS;
  }
  if (!raw || typeof raw !== "object") return NO_ELEMENTS;
  const o = raw as Record<string, unknown>;
  const sites: Record<string, PortfolioElement[]> = {};
  if (o.sites && typeof o.sites === "object") {
    for (const [repo, list] of Object.entries(o.sites as Record<string, unknown>)) {
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) continue;
      const els = elementList(list);
      if (els.length) sites[repo] = els;
    }
  }
  const capabilities: PortfolioCapability[] = [];
  if (Array.isArray(o.capabilities)) {
    for (const c of o.capabilities) {
      if (!c || typeof c !== "object") continue;
      const r = c as Record<string, unknown>;
      const title = text(r.title, 60);
      const line = text(r.line, 200);
      const elements = elementList(r.elements);
      if (title && line && elements.length) capabilities.push({ title, line, elements });
    }
  }
  return { sites, capabilities };
}
