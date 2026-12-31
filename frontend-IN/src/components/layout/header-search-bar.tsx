"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, FolderOpen, Search, X } from "lucide-react";

import { useSearchUi } from "@/components/search/search-ui-context";
import { Skeleton } from "@/components/ui/skeleton";

const PLACEHOLDER_IMAGE = "https://placehold.co/96x96/png?text=SkinDx";
const SKELETON_COUNT = 4;

function InlineSearchSkeleton() {
  return (
    <ul className="divide-y divide-border/60" aria-hidden="true">
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <li key={index} className="flex items-center gap-3 px-3 py-2.5">
          <Skeleton className="size-12 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3.5 w-3/5 rounded-full" />
            <Skeleton className="h-3 w-2/5 rounded-full" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function HeaderSearchBar() {
  const {
    query,
    setQuery,
    results,
    categoryResults,
    isSearching,
    hasCompletedSearch,
    resolveDestination,
    ensureCatalogLoaded,
  } = useSearchUi();
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const trimmedQuery = query.trim();
  const showDropdown = isFocused && Boolean(trimmedQuery);
  const showSkeleton =
    Boolean(trimmedQuery) && isSearching && results.length === 0;
  const showNoResults =
    Boolean(trimmedQuery) &&
    hasCompletedSearch &&
    !isSearching &&
    results.length === 0 &&
    categoryResults.length === 0;
  const showCategoryResults = categoryResults.length > 0;
  const showProductResults = results.length > 0 && !isSearching;

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFocused(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSelectResult = () => {
    setIsFocused(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative hidden w-full max-w-xl lg:block">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const nextQuery = query.trim();
          if (!nextQuery) {
            inputRef.current?.focus();
            return;
          }
          setIsFocused(false);
          router.push(resolveDestination(nextQuery));
        }}
        className="flex h-12 w-full items-center gap-2 rounded-full border border-outline-variant bg-white pr-1.5 pl-5 transition-colors focus-within:border-forest-green focus-within:ring-2 focus-within:ring-forest-green/15 hover:border-forest-green/50"
      >
        <input
          ref={inputRef}
          type="search"
          name="q"
          value={query}
          onFocus={() => {
            setIsFocused(true);
            ensureCatalogLoaded();
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            if (!isFocused) setIsFocused(true);
          }}
          placeholder="Search for products, concerns, ingredients..."
          aria-label="Search for products, concerns, ingredients"
          aria-expanded={showDropdown}
          aria-controls="header-search-results"
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-charcoal placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />

        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-warm-ivory hover:text-charcoal"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}

        <button
          type="submit"
          aria-label="Search"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-forest-green text-white transition-colors hover:bg-forest-green/90"
        >
          <Search className="size-4" aria-hidden="true" />
        </button>
      </form>

      {showDropdown ? (
        <div
          id="header-search-results"
          role="listbox"
          aria-label="Search results"
          className="absolute top-full right-0 left-0 z-50 mt-2 max-h-[min(70vh,28rem)] overflow-y-auto rounded-3xl border border-border bg-white p-2 shadow-[0_18px_45px_rgba(31,43,55,0.16)] animate-in fade-in-0 slide-in-from-top-1 duration-150"
        >
          {showSkeleton ? <InlineSearchSkeleton /> : null}

          {showNoResults ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-charcoal">
                No results for &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try searching by product name, concern, or category.
              </p>
            </div>
          ) : null}

          {showCategoryResults ? (
            <div className="mb-2">
              <p className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                Categories
              </p>
              <ul className="grid gap-0.5">
                {categoryResults.map((entry) => {
                  const imageUrl = entry.imageUrl || PLACEHOLDER_IMAGE;
                  return (
                    <li key={`${entry.kind}-${entry.id}`}>
                      <Link
                        href={entry.href}
                        role="option"
                        onClick={handleSelectResult}
                        className="group/res flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-warm-ivory focus-visible:bg-warm-ivory focus-visible:outline-none"
                      >
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-surface">
                          {entry.imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="44px"
                            />
                          ) : (
                            <span className="flex size-full items-center justify-center text-muted-foreground">
                              <FolderOpen className="size-4" aria-hidden="true" />
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-charcoal group-hover/res:text-forest-green">
                            {entry.name}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {entry.kind === "category"
                              ? "Main category"
                              : `Subcategory in ${entry.mainName}`}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover/res:translate-x-0.5 group-hover/res:-translate-y-0.5 group-hover/res:text-forest-green group-hover/res:opacity-100"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          {showProductResults ? (
            <div>
              <p className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                Products
              </p>
              <ul className="grid gap-0.5">
                {results.map((product) => {
                  const href = `/products/${encodeURIComponent(product.slug)}`;
                  const imageUrl = product.imageUrl || PLACEHOLDER_IMAGE;
                  return (
                    <li key={product.id}>
                      <Link
                        href={href}
                        role="option"
                        onClick={handleSelectResult}
                        className="group/res flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-warm-ivory focus-visible:bg-warm-ivory focus-visible:outline-none"
                      >
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-surface">
                          <Image
                            src={imageUrl}
                            alt=""
                            fill
                            className="object-contain p-0.5"
                            sizes="44px"
                          />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-charcoal group-hover/res:text-forest-green">
                          {product.name}
                        </span>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover/res:translate-x-0.5 group-hover/res:-translate-y-0.5 group-hover/res:text-forest-green group-hover/res:opacity-100"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          {showCategoryResults || showProductResults ? (
            <div className="mt-1 border-t border-border/60 px-3 py-2 text-center text-[11px] text-muted-foreground">
              Press <kbd className="rounded border border-border px-1.5 py-0.5 font-sans text-[10px]">Enter</kbd> to see all results for &ldquo;{trimmedQuery}&rdquo;
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
