import type { Service } from "./services";

/**
 * The live address of the site. Canonical links, the sitemap, llms.txt and social previews all use it.
 * When the site gets its own domain, change only this line.
 */
export const SITE_ORIGIN = "https://offramp-xkm.pages.dev";
export const SITE_NAME = "Offramp";

type PageHead = {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
  jsonLd?: Record<string, unknown>[];
};

/** Title, description, canonical address, social preview and structured data of one page. */
export function pageHead({ path, title, description, type = "website", jsonLd = [] }: PageHead) {
  const url = SITE_ORIGIN + path;
  const image = `${SITE_ORIGIN}/og-image.png`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Offramp: a clearer way out of subscriptions" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: image },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: jsonLd.length
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": jsonLd,
            }).replace(/</g, "\\u003c"),
          },
        ]
      : [],
  };
}

export function breadcrumb(items: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: SITE_ORIGIN + path,
    })),
  };
}

/** "Nova Greece — telecom contract" → "Nova Greece" */
export const shortName = (s: Service) => s.name.split(" — ")[0] ?? s.name;

export function clip(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max - 1)).replace(/[,;:.]$/, "")}…`;
}

export function guideTitle(s: Service) {
  const title = `How to cancel ${shortName(s)}: steps and official link`;
  return title.length <= 55 ? `${title} | ${SITE_NAME}` : title;
}

export function guideDescription(s: Service) {
  const firstCaution = s.caution.split(/(?<=\.)\s/)[0] ?? "";
  return clip(
    `Cancel ${shortName(s)} in ${s.steps.length} steps, with a link to the provider's own page. ${firstCaution}`,
    158,
  );
}
