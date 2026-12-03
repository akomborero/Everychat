import { useEffect } from "react";
import { BRAND_NAME, DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, SITE_URL } from "../config";

export interface SeoProps {
  title: string;
  description?: string;
  /** Path starting with /, or absolute URL. */
  path?: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
  /** Extra JSON-LD objects to inject. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"][data-seo="1"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    el.setAttribute("data-seo", "1");
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function removeMeta(attr: "name" | "property", key: string) {
  document.head.querySelector(`meta[${attr}="${key}"][data-seo="1"]`)?.remove();
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"][data-seo="1"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    el.setAttribute("data-seo", "1");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function absoluteUrl(path?: string) {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function setJsonLd(data: SeoProps["jsonLd"]) {
  document.head.querySelectorAll('script[type="application/ld+json"][data-seo="1"]').forEach((n) => n.remove());
  const items = !data ? [] : Array.isArray(data) ? data : [data];
  for (const item of items) {
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.setAttribute("data-seo", "1");
    el.text = JSON.stringify(item);
    document.head.appendChild(el);
  }
}

export function applySeo({ title, description = DEFAULT_DESCRIPTION, path, image = DEFAULT_OG_IMAGE, type = "website", noindex, jsonLd }: SeoProps) {
  const fullTitle = title.includes(BRAND_NAME) ? title : `${title} · ${BRAND_NAME}`;
  const url = absoluteUrl(path);
  document.title = fullTitle;

  upsertMeta("name", "description", description);
  upsertMeta("name", "robots", noindex ? "noindex,nofollow" : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1");
  upsertLink("canonical", url);

  upsertMeta("property", "og:site_name", BRAND_NAME);
  upsertMeta("property", "og:title", fullTitle);
  upsertMeta("property", "og:description", description);
  upsertMeta("property", "og:type", type);
  upsertMeta("property", "og:url", url);
  upsertMeta("property", "og:image", image);
  upsertMeta("property", "og:image:alt", `${BRAND_NAME} - WhatsApp AI Business OS`);

  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:title", fullTitle);
  upsertMeta("name", "twitter:description", description);
  upsertMeta("name", "twitter:image", image);

  // Clean up stale optional tags from previous pages.
  removeMeta("name", "keywords");
  setJsonLd(jsonLd);
}

export function Seo(props: SeoProps) {
  const { title, description, path, image, type, noindex, jsonLd } = props;
  useEffect(() => {
    applySeo({ title, description, path, image, type, noindex, jsonLd });
  }, [title, description, path, image, type, noindex, JSON.stringify(jsonLd)]);
  return null;
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.svg`,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND_NAME,
    url: SITE_URL,
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(faq: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

export function softwareJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: BRAND_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free account available; plans being finalised." },
  };
}
