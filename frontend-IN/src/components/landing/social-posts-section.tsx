"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { SocialPost } from "@/types/social-posts";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

type SocialPostsSectionProps = {
  posts: SocialPost[];
};

export function SocialPostsSection({ posts }: SocialPostsSectionProps) {
  const [api, setApi] = useState<CarouselApi>();

  useEffect(() => {
    if (!api || posts.length <= 1) return;

    const timer = window.setInterval(() => {
      api.scrollNext();
    }, 4500);

    return () => window.clearInterval(timer);
  }, [api, posts.length]);

  if (posts.length === 0) {
    return null;
  }

  return (
    <section
      className="w-full overflow-hidden bg-surface-container-low py-16 lg:py-20"
      aria-label="Social media posts"
    >
      <div className="container-page">
        <div className="mb-10 flex w-full flex-col items-center text-center">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Community &amp; Updates
          </span>
          <div className="mt-2 flex w-full items-center gap-4 sm:gap-6">
            <span className="h-px flex-1 bg-outline-variant" aria-hidden="true" />
            <h2 className="shrink-0 font-display text-[28px] leading-[1.15] font-normal text-charcoal sm:text-[36px]">
              Follow us on <span className="italic text-forest-green">Instagram</span>
            </h2>
            <span className="h-px flex-1 bg-outline-variant" aria-hidden="true" />
          </div>
        </div>

        <Carousel
          opts={{ align: "start", loop: posts.length > 4 }}
          setApi={setApi}
          className="w-full"
        >
          <CarouselContent className="-ml-5">
            {posts.map((post) => {
              const isFacebook = post.postType === "facebook";
              const Icon = isFacebook ? FacebookIcon : InstagramIcon;

              return (
                <CarouselItem
                  key={post.id}
                  className="basis-[80%] pl-5 sm:basis-1/2 lg:basis-1/4"
                >
                  <a
                    href={post.postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block aspect-square w-full overflow-hidden rounded-3xl border border-outline-variant/50 bg-white shadow-[0_8px_24px_rgba(36,45,41,0.05)] transition-shadow duration-300 hover:shadow-[0_14px_32px_rgba(36,45,41,0.1)]"
                  >
                    <Image
                      src={post.imageUrl}
                      alt={
                        isFacebook
                          ? "Facebook post thumbnail"
                          : "Instagram post thumbnail"
                      }
                      fill
                      sizes="(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-primary-container/55 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                      <span className="flex size-14 items-center justify-center rounded-full bg-white/95 text-forest-green shadow-md transition-transform duration-300 group-hover:scale-105">
                        <Icon className="size-6" />
                      </span>
                      <span className="sr-only">
                        Open {isFacebook ? "Facebook" : "Instagram"} post
                      </span>
                    </div>
                  </a>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          {posts.length > 4 ? (
            <>
              <CarouselPrevious className="-left-3 hidden size-10 border-outline-variant bg-white text-charcoal shadow-md hover:border-forest-green hover:text-forest-green sm:flex" />
              <CarouselNext className="-right-3 hidden size-10 border-outline-variant bg-white text-charcoal shadow-md hover:border-forest-green hover:text-forest-green sm:flex" />
            </>
          ) : null}
        </Carousel>
      </div>
    </section>
  );
}
