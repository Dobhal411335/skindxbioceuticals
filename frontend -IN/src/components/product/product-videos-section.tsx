import { youtubeEmbedUrl } from "@/lib/youtube";
import type { PublicProductVideo } from "@/types/product";

type ProductVideosSectionProps = {
  videos: PublicProductVideo[];
};

export function ProductVideosSection({ videos }: ProductVideosSectionProps) {
  const rows = [...videos].sort((a, b) => a.sortOrder - b.sortOrder);
  if (rows.length === 0) {
    return null;
  }

  return (
    <section
      className="w-full bg-white py-16 lg:py-20"
      aria-labelledby="product-videos-heading"
    >
      <div className="container-page space-y-12 lg:space-y-16">
        <div className="max-w-2xl">
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Videos
          </span>
          <h2
            id="product-videos-heading"
            className="mt-1.5 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
          >
            Watch and Learn
          </h2>
        </div>

        <div className="space-y-12 lg:space-y-16">
          {rows.map((video, index) => {
            const reverse = index % 2 === 1;
            const embed = youtubeEmbedUrl(video.url);

            return (
              <article
                key={video.id}
                className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-12 ${
                  reverse ? "lg:[&>*:first-child]:order-2" : ""
                }`}
              >
                <div className="space-y-4">
                  <h3 className="font-display text-[24px] leading-snug font-normal text-charcoal sm:text-[28px]">
                    {video.name}
                  </h3>
                  {video.description ? (
                    <div
                      className="rich-html max-w-xl text-[15px] leading-relaxed text-muted-foreground [&_a]:text-forest-green [&_p:not(:last-child)]:mb-3"
                      dangerouslySetInnerHTML={{ __html: video.description }}
                    />
                  ) : null}
                </div>

                <div className="overflow-hidden rounded-3xl bg-warm-ivory shadow-sm">
                  {embed ? (
                    <div className="aspect-video">
                      <iframe
                        title={video.name}
                        src={embed}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex aspect-video items-center justify-center px-6 text-center text-sm font-semibold text-forest-green underline-offset-4 hover:underline"
                    >
                      Open video
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
