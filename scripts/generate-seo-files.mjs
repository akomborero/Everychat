import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const siteUrl = (process.env.VITE_SITE_URL || "https://everychat-1.onrender.com").replace(/\/+$/, "");
const brand = "Everychat";
const defaultDescription =
  "Connect your WhatsApp Business number and let Everychat answer customers, capture leads and book appointments, with your team able to take over at any time.";

const faq = [
  ["Do I need a new phone number?", "You need a number that isn't currently active in the regular WhatsApp or WhatsApp Business app, because it moves onto WhatsApp's business platform. Many businesses use a dedicated number."],
  ["Will the AI make things up?", "It's instructed to answer only from the information you provide and to hand the conversation to your team when it can't. You can test it before it talks to a real customer and take over any chat at any time. No AI is perfect, so we recommend checking early conversations."],
  ["What languages does it reply in?", "It replies in the language the customer writes in."],
  ["Do I need to be technical?", "No. You connect with a Facebook sign-in and fill in simple forms."],
  ["What does WhatsApp itself cost?", "WhatsApp charges for some business messages under Meta's own pricing, billed by Meta to your WhatsApp Business account. We show you your message and AI usage so there are no surprises."],
  ["Can my team use it too?", "Yes. You can add team members with different roles: admin, staff and view-only."],
  ["Is my customers' data kept private?", "Each business's data is kept separate, WhatsApp access tokens are stored encrypted, and passwords are stored only as hashes. See our Security page for details."],
];

const products = [
  { slug: "whatsapp", name: "WhatsApp connection", intro: "Use the official WhatsApp Business Platform. Sign in with Facebook, pick your number, confirm a code, and you're connected. We never see your WhatsApp password." },
  { slug: "ai", name: "AI assistant", intro: "Give it your prices, hours, policies and documents. It replies to customers on WhatsApp in your tone, and hands the chat to your team when it can't help." },
  { slug: "inbox", name: "Team inbox", intro: "See every WhatsApp conversation in one place. Jump in when a person is needed, and hand it back when you're done." },
  { slug: "customers", name: "Leads & customers", intro: "People who message you become customers automatically. People who show interest become leads you can follow up." },
  { slug: "bookings", name: "Bookings", intro: "Set the times you're available. The AI offers real open slots, collects the customer's name, and confirms the booking once it's saved." },
];

const routes = [
  {
    path: "/welcome",
    title: "Your WhatsApp number, answered by AI",
    description: defaultDescription,
    priority: "1.0",
    changefreq: "weekly",
    jsonLd: [
      { "@context": "https://schema.org", "@type": "Organization", name: brand, url: siteUrl, logo: `${siteUrl}/favicon.svg` },
      { "@context": "https://schema.org", "@type": "WebSite", name: brand, url: siteUrl },
      { "@context": "https://schema.org", "@type": "SoftwareApplication", name: brand, applicationCategory: "BusinessApplication", operatingSystem: "Web", description: defaultDescription, url: siteUrl, offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free account available; plans being finalised." } },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  },
  ...products.map((p) => ({
    path: `/product/${p.slug}`,
    title: `${p.name} | ${brand}`,
    description: p.intro,
    priority: "0.9",
    changefreq: "weekly",
    jsonLd: [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/welcome` }, { "@type": "ListItem", position: 2, name: p.name, item: `${siteUrl}/product/${p.slug}` }] }],
  })),
  { path: "/pricing", title: "Pricing", description: "See what goes into the cost of running an AI assistant on WhatsApp: subscription, Meta message fees, and AI usage. Plans being finalised.", priority: "0.8", changefreq: "weekly", jsonLd: [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.slice(4, 6).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] },
  { path: "/security", title: "Security", description: "How Everychat protects your business and customer data: encrypted WhatsApp tokens, separated tenant data, role-based access, and validated AI actions.", priority: "0.7", changefreq: "monthly", jsonLd: [] },
  { path: "/contact", title: "Contact", description: "Get in touch with the Everychat team for setup, pricing, or data protection questions.", priority: "0.6", changefreq: "monthly", jsonLd: [] },
  { path: "/privacy", title: "Privacy Policy", description: "How Everychat collects, uses, and protects personal data.", priority: "0.4", changefreq: "monthly", jsonLd: [] },
  { path: "/terms", title: "Terms of Service", description: "Terms governing your use of Everychat, including WhatsApp, AI, and account responsibilities.", priority: "0.4", changefreq: "monthly", jsonLd: [] },
  { path: "/data-deletion", title: "Delete your data", description: "How to request deletion of your personal data from Everychat.", priority: "0.4", changefreq: "monthly", jsonLd: [] },
];

function esc(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function upsert(html, pattern, replacement, fallbackBefore = "</head>") {
  return pattern.test(html) ? html.replace(pattern, replacement) : html.replace(fallbackBefore, `${replacement}\n  ${fallbackBefore}`);
}

function routeBody(route) {
  const links = routes.map((r) => `<li><a href="${esc(r.path)}">${esc(r.title.includes(brand) ? r.title : `${r.title} · ${brand}`)}</a></li>`).join("");
  return `<div id="root"><noscript><main style="font-family:system-ui;max-width:900px;margin:40px auto;padding:0 20px"><h1>${esc(route.h1 || route.title)}</h1><p>${esc(route.description || defaultDescription)}</p><p><a href="/register">Start free</a> · <a href="/login">Sign in</a></p><nav aria-label="Public pages"><ul>${links}</ul></nav></main></noscript></div>`;
}

function injectMeta(template, route) {
  const url = `${siteUrl}${route.path}`;
  const fullTitle = route.title.includes(brand) ? route.title : `${route.title} · ${brand}`;
  const desc = route.description || defaultDescription;
  const image = `${siteUrl}/og-cover.svg`;
  let html = template;
  html = upsert(html, /<title>[\s\S]*?<\/title>/i, `<title>${esc(fullTitle)}</title>`);
  html = upsert(html, /<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${esc(desc)}" />`);
  html = upsert(html, /<meta\s+name="robots"[^>]*>/i, `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />`);
  html = upsert(html, /<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${esc(url)}" />`);
  html = upsert(html, /<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${esc(fullTitle)}" />`);
  html = upsert(html, /<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${esc(desc)}" />`);
  html = upsert(html, /<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${esc(url)}" />`);
  html = upsert(html, /<meta\s+property="og:type"[^>]*>/i, `<meta property="og:type" content="website" />`);
  html = upsert(html, /<meta\s+property="og:image"[^>]*>/i, `<meta property="og:image" content="${esc(image)}" />`);
  html = upsert(html, /<meta\s+name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${esc(fullTitle)}" />`);
  html = upsert(html, /<meta\s+name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${esc(desc)}" />`);
  html = upsert(html, /<meta\s+name="twitter:image"[^>]*>/i, `<meta name="twitter:image" content="${esc(image)}" />`);
  const ld = (route.jsonLd && route.jsonLd.length)
    ? `<script type="application/ld+json">${JSON.stringify(route.jsonLd.length === 1 ? route.jsonLd[0] : { "@context": "https://schema.org", "@graph": route.jsonLd.map(({ "@context": _c, ...rest }) => rest) })}</script>`
    : "";
  html = upsert(html, /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i, ld || "<!-- no-jsonld -->");
  html = html.replace("<!-- no-jsonld -->\n  ", "");
  html = html.replace(/<div id="root"><\/div>/, routeBody(route));
  return html;
}

if (!fs.existsSync(dist)) {
  console.error("dist/ not found; run vite build first");
  process.exit(1);
}

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
for (const route of routes) {
  const dir = path.join(dist, ...route.path.replace(/^\//, "").split("/"));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), injectMeta(template, route));
}

// sitemap
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
  .map((r) => `  <url><loc>${siteUrl}${r.path}</loc><changefreq>${r.changefreq}</changefreq><priority>${r.priority}</priority></url>`)
  .join("\n")}\n</urlset>\n`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);

// robots
const robots = `User-agent: *\nAllow: /\nDisallow: /inbox\nDisallow: /leads\nDisallow: /customers\nDisallow: /bookings\nDisallow: /knowledge\nDisallow: /ai\nDisallow: /settings\nDisallow: /analytics\nDisallow: /admin\nDisallow: /login\nDisallow: /register\nDisallow: /forgot-password\nDisallow: /reset-password\nDisallow: /verify-email\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
fs.writeFileSync(path.join(dist, "robots.txt"), robots);

console.log(`Generated SEO files for ${routes.length} routes at ${siteUrl}`);
