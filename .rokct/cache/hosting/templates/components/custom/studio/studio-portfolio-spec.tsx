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

// One element taken apart (hosting_sdk 1.31.0): the real element, large,
// with a dot on each part it explains and a leader line out to the callout
// in the gutter beside it, like a phone launch. Server component; the same
// markup draws the web page and the landscape PDF page (studio-portfolio.css
// sizes both). Copy is ours, so it is not run through tx().

import type { PortfolioElement } from "./studio-portfolio-elements";

export function ElementSpec({ el, seen }: { el: PortfolioElement; seen?: string }) {
  return (
    <figure className="pf-spec">
      <figcaption>
        <b>{el.title}</b>
        {seen ? <span>{seen}</span> : null}
      </figcaption>
      <div className="pf-spec-pic" style={{ aspectRatio: `${el.w} / ${el.h}` }}>
        <img src={el.image} alt={el.title} loading="lazy" />
        {el.callouts.map((c) => {
          const x = `${(c.x * 100).toFixed(2)}%`;
          const y = `${(c.y * 100).toFixed(2)}%`;
          const line = c.side === "L" ? { left: -28, width: `calc(${x} + 28px)`, top: y } : { left: x, right: -28, top: y };
          return (
            <span key={c.title} className={`pf-co pf-co-${c.side}`}>
              <i className="pf-co-line" style={line} />
              <i className="pf-co-dot" style={{ left: x, top: y }} />
              <span className="pf-co-text" style={{ top: y }}>
                <b>{c.title}</b>
                <span>{c.line}</span>
              </span>
            </span>
          );
        })}
      </div>
    </figure>
  );
}
