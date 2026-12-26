import Link from "next/link";
import { ArrowRight, Compass, Home, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";

export function NotFoundView() {
  return (
    <section className="relative overflow-hidden bg-surface-warm px-4 py-20 text-foreground sm:px-6 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 size-[420px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="container-page relative mx-auto max-w-2xl rounded-3xl border border-border bg-card px-6 py-14 text-center shadow-[0_20px_50px_rgba(67,53,37,.08)] sm:px-12 sm:py-16">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-soft-mint px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-primary uppercase">
          <Compass className="size-3.5" aria-hidden="true" />
          <span>Error 404</span>
        </div>

        <h1 className="mt-6 font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Page not found
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you&apos;re looking for may have been moved, renamed, or is no
          longer available. Head back home or explore our skincare &amp; wellness
          catalog.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            asChild
            size="lg"
            className="w-full rounded-full bg-primary px-7 py-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover sm:w-auto"
          >
            <Link href="/">
              <Home className="mr-2 size-4" aria-hidden="true" />
              Back to Home
              <ArrowRight className="ml-2 size-4" aria-hidden="true" />
            </Link>
          </Button>

          <Button
            asChild
            size="lg"
            variant="outline"
            className="w-full rounded-full border-primary/40 bg-background px-7 py-6 text-sm font-semibold text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary hover:bg-secondary hover:text-secondary-foreground sm:w-auto"
          >
            <Link href="/category">
              <ShoppingBag className="mr-2 size-4" aria-hidden="true" />
              Browse Products
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
