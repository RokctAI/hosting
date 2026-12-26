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

// The CORTEX frame for corporate_sdk's legal pages (/legal, /legal/terms,
// /legal/privacy), hosting_sdk 1.37.0. corporate_sdk installs a plain default
// here; hosting_sdk is the home SDK, so the installer keeps this copy, as with
// site-shell.tsx for the sign-in pages. Presentation only: the words are
// data/legal/*.md, which this SDK installs. The footer links the pages, so `terms` isn't
// drawn here.

import type { ReactNode } from "react";

import "@/components/custom/studio/studio.css";

import { BackToTop } from "@/components/custom/back-to-top";
import type { PublicTerm } from "@/components/custom/landing/legal-links";
import { StudioCurrencyProvider, StudioHeader } from "@/components/custom/studio/studio-client";
import { studioFontClassName } from "@/components/custom/studio/studio-fonts";
import { StudioFooter } from "@/components/custom/studio/studio-home";

export interface LegalFrameProps {
  /** The published documents; the CORTEX footer names its own links. */
  terms: readonly PublicTerm[];
  /** corporate_sdk's switch for its top bar link; the CORTEX header has none. */
  indexLink?: boolean;
  children: ReactNode;
}

export function LegalFrame({ children }: LegalFrameProps) {
  return (
    <StudioCurrencyProvider>
      <div id="top" className={`st ${studioFontClassName}`} data-legal-frame="">
        <StudioHeader base="/" />
        <main className="lg">{children}</main>
        <StudioFooter />
        <BackToTop />
      </div>
    </StudioCurrencyProvider>
  );
}

export default LegalFrame;
