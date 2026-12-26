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

// /terms: the terms stand on /legal/terms since 1.37.0 (data/legal/terms.md,
// drawn by corporate_sdk in the CORTEX frame). Links to
// the old address still lead there.

import { permanentRedirect } from "next/navigation";

import { STUDIO_ORDER_COPY } from "@/components/custom/studio/studio-order";

export default function Page(): never {
  permanentRedirect(STUDIO_ORDER_COPY.termsHref);
}
