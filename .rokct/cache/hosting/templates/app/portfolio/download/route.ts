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


// GET /portfolio/download (hosting_sdk 1.30.3): the current portfolio
// version's PDF, served from our own address (Ray 2026-12-08: "hide it like
// we hide apk"). The file lives on the registry's portfolio-assets branch;
// the visitor never sees that address. 404 while no version or PDF exists.

import { loadPortfolio } from "@/components/custom/studio/studio-portfolio-load";
import { portfolioPdfName, portfolioPdfSource } from "@/components/custom/studio/studio-portfolio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const { version } = loadPortfolio();
  if (!version) return new Response("No portfolio PDF yet.", { status: 404 });
  let upstream: Response;
  try {
    upstream = await fetch(portfolioPdfSource(version), { next: { revalidate: 3600 } });
  } catch {
    return new Response("The portfolio PDF is not available right now.", { status: 502 });
  }
  if (!upstream.ok || !upstream.body) {
    return new Response("The PDF of this version is being prepared.", { status: 404 });
  }
  return new Response(upstream.body, {
    status: 200,
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${portfolioPdfName(version)}"`,
      "cache-control": "public, max-age=3600",
    },
  });
}
