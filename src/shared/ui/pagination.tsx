import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatNumber } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";

interface PaginationProps {
  page: number;
  size: number;
  total: number;
  /** nom des éléments, au pluriel : « commandes » */
  label?: string;
  /** navigation par état (back-office, espace client) */
  onPage?: (page: number) => void;
  onSize?: (size: number) => void;
  /** navigation par adresse (catalogue) : pages partageables et indexables */
  hrefFor?: (page: number) => string;
  sizes?: number[];
  className?: string;
}

/** 1 … 4 [5] 6 … 12 */
function pageList(page: number, pages: number): (number | "…")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const near = page <= 4 ? [2, 3, 4, 5] : page >= pages - 3 ? [pages - 4, pages - 3, pages - 2, pages - 1] : [page - 1, page, page + 1];
  return [1, ...(near[0] > 2 ? (["…"] as const) : []), ...near, ...(near[near.length - 1] < pages - 1 ? (["…"] as const) : []), pages];
}

export function Pagination({ page, size, total, label = "résultats", onPage, onSize, hrefFor, sizes = [10, 20, 50, 100], className }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / size));
  const smallest = onSize ? Math.min(...sizes, size) : size;
  if (total <= smallest) return null;

  const item = (target: number, content: React.ReactNode, { current, disabled, name, extra }: { current?: boolean; disabled?: boolean; name: string; extra?: string }) => {
    const cls = cn(
      "grid h-9 min-w-9 place-items-center rounded-lg px-2 text-sm font-semibold tabular-nums transition",
      current ? "bg-brand-600 text-white" : "text-ink-600 hover:bg-ink-100",
      disabled && "pointer-events-none opacity-35",
      extra,
    );
    if (hrefFor)
      return disabled ? (
        <span key={name} className={cls} aria-hidden>
          {content}
        </span>
      ) : (
        <Link key={name} href={hrefFor(target)} className={cls} aria-label={name} aria-current={current ? "page" : undefined}>
          {content}
        </Link>
      );
    return (
      <button
        key={name}
        type="button"
        className={cls}
        disabled={disabled}
        aria-label={name}
        aria-current={current ? "page" : undefined}
        onClick={(e) => {
          const list = e.currentTarget.closest("[data-pagination]")?.parentElement;
          onPage?.(target);
          // la nouvelle page se lit depuis le début de la liste
          if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView({ block: "start" });
        }}
      >
        {content}
      </button>
    );
  };

  return (
    <nav data-pagination aria-label={`Pagination : ${label}`} className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3", className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-500">
        <p aria-live="polite">
          <b className="font-semibold text-ink-800">
            {formatNumber((page - 1) * size + 1)}–{formatNumber(Math.min(page * size, total))}
          </b>{" "}
          sur {formatNumber(total)} {label}
        </p>
        {onSize && (
          <label className="flex items-center gap-1.5">
            Par page
            <select value={size} onChange={(e) => onSize(Number(e.target.value))} className="h-8 rounded-lg border border-ink-200 bg-white px-1.5 text-xs font-semibold text-ink-700">
              {[...new Set([...sizes, size])].sort((a, b) => a - b).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {pages > 1 && (
        <div className="flex items-center gap-0.5">
          {item(page - 1, <ChevronLeft className="size-4" />, { disabled: page === 1, name: "Page précédente" })}
          <span className="px-2 text-xs font-semibold text-ink-600 sm:hidden">
            Page {page} / {pages}
          </span>
          {pageList(page, pages).map((p, i) =>
            p === "…" ? (
              <span key={`e${i}`} className="hidden w-6 text-center text-ink-400 sm:block">
                …
              </span>
            ) : (
              item(p, p, { current: p === page, name: `Page ${p}`, extra: "hidden sm:grid" })
            ),
          )}
          {item(page + 1, <ChevronRight className="size-4" />, { disabled: page === pages, name: "Page suivante" })}
        </div>
      )}
    </nav>
  );
}
