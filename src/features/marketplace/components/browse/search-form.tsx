"use client";

import { Package, Search, Tag, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { browseHref } from "@/features/marketplace/lib/categories";
import type { ListingSort } from "@/features/marketplace/lib/filters";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { cn } from "@/shared/lib/utils";

type SuggestionKind = "keyword" | "category" | "listing";

type Suggestion = {
  label: string;
  value: string;
  kind: SuggestionKind;
  categorySlug?: string;
};

type SearchFormProps = {
  query: string;
  categorySlug: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  location?: string | null;
  sort?: ListingSort;
};

const KIND_LABEL: Record<SuggestionKind, string> = {
  keyword: "Keyword",
  category: "Category",
  listing: "Listing",
};

function SuggestionIcon({ kind }: { kind: SuggestionKind }) {
  if (kind === "category")
    return <Tag aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />;
  if (kind === "listing")
    return <Package aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />;
  return <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />;
}

export function SearchForm({
  query,
  categorySlug,
  minPrice = null,
  maxPrice = null,
  location = null,
  sort = "newest",
}: SearchFormProps) {
  const router = useRouter();
  const [value, setValue] = useState(query);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const initialRender = useRef(true);
  const wrapperRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setValue(query);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    const trimmed = value.trim();
    const timer = setTimeout(
      async () => {
        try {
          const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(trimmed)}`, {
            signal: controller.signal,
          });
          if (!response.ok) return;
          const data = (await response.json()) as { suggestions?: Suggestion[] };
          setSuggestions(data.suggestions ?? []);
          setActiveIndex(-1);
        } catch (error) {
          if ((error as Error).name !== "AbortError") {
            console.error("Failed to load search suggestions", error);
          }
        }
      },
      trimmed ? 200 : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false;
      return;
    }
    const trimmed = value.trim();
    if (trimmed === query.trim()) return;
    const timer = setTimeout(() => {
      setIsFocused(false);
      setActiveIndex(-1);
      router.replace(
        browseHref({ categorySlug, query: trimmed, minPrice, maxPrice, location, sort }),
        { scroll: false },
      );
    }, 900);
    return () => clearTimeout(timer);
  }, [value, query, categorySlug, minPrice, maxPrice, location, sort, router]);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsFocused(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const showSuggestions = isFocused && suggestions.length > 0;

  function navigate(nextHref: string) {
    setIsFocused(false);
    setActiveIndex(-1);
    router.push(nextHref);
  }

  function applyQuery(nextValue: string) {
    setValue(nextValue);
    navigate(
      browseHref({ categorySlug, query: nextValue.trim(), minPrice, maxPrice, location, sort }),
    );
  }

  function selectSuggestion(suggestion: Suggestion) {
    if (suggestion.kind === "category" && suggestion.categorySlug) {
      setValue("");
      navigate(
        browseHref({
          categorySlug: suggestion.categorySlug,
          minPrice,
          maxPrice,
          location,
          sort,
        }),
      );
      return;
    }
    applyQuery(suggestion.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      selectSuggestion(suggestions[activeIndex]);
      return;
    }
    applyQuery(value);
  }

  return (
    <form ref={wrapperRef} onSubmit={handleSubmit} className="w-full lg:max-w-[26rem]">
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setIsFocused(true);
            }}
            onFocus={() => setIsFocused(true)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setIsFocused(true);
                setActiveIndex((index) => Math.min(index + 1, suggestions.length - 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActiveIndex((index) => Math.max(index - 1, 0));
              } else if (event.key === "Escape") {
                setIsFocused(false);
                setActiveIndex(-1);
              }
            }}
            name="q"
            placeholder="Search listings..."
            aria-label="Search listings"
            autoComplete="off"
            maxLength={100}
            role="combobox"
            aria-expanded={showSuggestions}
            aria-controls="search-suggestions"
            aria-autocomplete="list"
            aria-activedescendant={
              showSuggestions && activeIndex >= 0 ? `search-suggestion-${activeIndex}` : undefined
            }
            className="pl-10 pr-11"
          />
          {value ? (
            <button
              type="button"
              onClick={() => {
                applyQuery("");
              }}
              aria-label="Clear search"
              className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-r-control text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : null}

          {showSuggestions ? (
            <div
              id="search-suggestions"
              role="listbox"
              aria-label="Search suggestions"
              className="absolute left-0 top-full z-30 mt-1 w-full min-w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-card border border-border bg-surface p-1 shadow-[0_8px_24px_rgba(36,20,23,0.14)]"
            >
              {suggestions.map((suggestion, index) => (
                <button
                  key={`${suggestion.kind}:${suggestion.value}`}
                  id={`search-suggestion-${index}`}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectSuggestion(suggestion)}
                  className={cn(
                    "flex min-h-11 w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                    index === activeIndex
                      ? "bg-primary-soft text-primary-soft-foreground"
                      : "text-foreground hover:bg-background",
                  )}
                >
                  <SuggestionIcon kind={suggestion.kind} />
                  <span className="min-w-0 flex-1 truncate">{suggestion.label}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {KIND_LABEL[suggestion.kind]}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <Button type="submit" aria-label="Search" className="h-11 shrink-0 px-3.5">
          <Search aria-hidden="true" className="h-4 w-4" />
          <span className="hidden sm:inline">Search</span>
        </Button>
      </div>
    </form>
  );
}
