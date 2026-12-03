export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  console.log("[AURA-SEO] Generating dynamic robots.txt rules for:", baseUrl);

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/audit"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}