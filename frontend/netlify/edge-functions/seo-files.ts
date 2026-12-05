// Per-domain sitemap.xml and robots.txt for every custom domain attached
// to this Netlify site. Runs at the edge, so it sees the real visitor host.
// Before: netlify.toml proxied these two files to Railway, Railway overwrote
// Host / X-Forwarded-Host, and the backend fell back to the first published
// country (swiftformationsuk.com) on every domain.
// Edge functions run before [[redirects]], and the proxy rules are removed.

export default async (request: Request) => {
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const base = `https://${host}`;

  if (url.pathname === "/robots.txt") {
    const body = [
      "User-agent: *",
      "Allow: /",
      "Disallow: /admin",
      "Disallow: /api",
      "",
      `Sitemap: ${base}/sitemap.xml`,
      "",
    ].join("\n");
    return new Response(body, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  }

  const today = new Date().toISOString().slice(0, 10);
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    "  <url>",
    `    <loc>${base}/</loc>`,
    `    <lastmod>${today}</lastmod>`,
    "    <changefreq>weekly</changefreq>",
    "    <priority>1.0</priority>",
    "  </url>",
    "</urlset>",
    "",
  ].join("\n");
  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
};

export const config = { path: ["/sitemap.xml", "/robots.txt"] };
