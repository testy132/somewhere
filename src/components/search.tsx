"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type SearchItem = { name: string; path: string; category: string; intro: string };

/** Filters tools as you type. Arrow Down moves from the box into the results. */
export function ToolSearch({ items, large }: { items: SearchItem[]; large?: boolean }) {
  const [q, setQ] = useState("");
  const listId = useId();
  const list = useRef<HTMLUListElement>(null);
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = terms.length ? items.filter((t) => terms.every((w) => `${t.name} ${t.category} ${t.intro}`.toLowerCase().includes(w))).slice(0, 8) : [];
  const focusHit = (i: number) => list.current?.querySelectorAll("a")[i]?.focus();

  return (
    <div className="relative" onKeyDown={(e) => e.key === "Escape" && setQ("")}>
      <label htmlFor={`${listId}-q`} className="sr-only">
        Search tools
      </label>
      <SearchIcon aria-hidden className={cn("pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground", large ? "size-5" : "size-4")} />
      <input
        id={`${listId}-q`}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && hits.length) {
            e.preventDefault();
            focusHit(0);
          }
        }}
        placeholder={`Search ${items.length} tools…`}
        autoComplete="off"
        aria-controls={hits.length ? listId : undefined}
        className={cn(
          "w-full rounded-lg border border-input bg-card pr-3 text-foreground shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40",
          large ? "h-12 pl-10 text-base" : "h-9 pl-9 text-sm",
        )}
      />
      {terms.length > 0 && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-lg border bg-card shadow-lg">
          {hits.length === 0 ? (
            <p className="px-3 py-3 text-sm text-muted-foreground" role="status">
              No tools match “{q}”.
            </p>
          ) : (
            <ul id={listId} ref={list} aria-label="Matching tools">
              {hits.map((t, i) => (
                <li key={t.path}>
                  <Link
                    href={t.path}
                    onClick={() => setQ("")}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        focusHit(i + (e.key === "ArrowDown" ? 1 : -1));
                      }
                    }}
                    className="block px-3 py-2.5 outline-none hover:bg-accent focus-visible:bg-accent"
                  >
                    <span className="block text-sm font-medium">{t.name}</span>
                    <span className="block text-xs text-muted-foreground">{t.category}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
