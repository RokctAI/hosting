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

// The hosting storefront's site metadata, for base_sdk's site-metadata
// registry (components/custom/landing/site-metadata.ts, base_sdk >= 1.15.0):
// the <title>, description and social-card facts the host layout, the
// landing page and the generated Open Graph / Twitter image read from ONE
// registered module.
//
// The shape is written out here rather than imported from base's file, as
// lms-site-metadata.ts and agent-site-metadata.ts do: an `import type` of a
// module that is not on disk is a compile error, and the registry checks the
// default export structurally when it loads this module.
//
// `icon` (1.21.3): the CORTEX mark, a "C" in the wordmark's face (Big
// Shoulders Display 800, paper on ink) with the wordmark's square, at
// public/studio/brand/c-mark.png (512px, so it doubles as the Apple
// touch icon; c-mark.svg beside it is the source). Before 1.21.3 there
// was none and base_sdk drew the domain's first letter, an "R" (Ray: "cortex
// is rebranded but it is still using R favicon"). No `still`, no `logo`,
// no `ogImage`: there is no hosting artwork in the sources, and base's
// generated card draws the tagline on its own. No `url`: the storefront's
// host is not fixed in any source yet; base falls back to the shell's
// NEXT_PUBLIC_SITE_URL. The words are the front
// page's own (app/page.tsx); pages without a description of their own, a
// shared link and llms.txt use them.

/** The subset of base_sdk >= 1.15.0's SiteMetadataCopy this module fills. */
export interface HostingSiteMetadata {
  title: string;
  description: string;
  tagline: string;
  siteName?: string;
  url?: string;
  keywords?: string[];
  /** A ready-made png/jpg preview; none here, base generates one. */
  ogImage?: string;
  /** Asset path drawn into the generated preview image; none here. */
  logo?: string;
  /** The favicon (base_sdk >= 1.17.0): a public path. */
  icon?: string;
  locale?: string;
}

const HOSTING_SITE_METADATA: HostingSiteMetadata = {
  siteName: "CORTEX",
  title: "CORTEX: design and hosting for small businesses",
  tagline: "Websites, logos, business plans and print, at one price before work starts",
  description:
    "CORTEX, design and hosting for small businesses. Websites, logos, business plans, pitch decks, print and social posts, with one price before work starts.",
  keywords: ["website design", "logo design", "business plan", "pitch deck", "hosting", "small business", "CORTEX"],
  icon: "/studio/brand/c-mark.png",
  locale: "en_ZA",
};

export default HOSTING_SITE_METADATA;
