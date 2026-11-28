import { PageId } from "../components/Navbar";

export interface PageSeoMeta {
  title: string;
  description: string;
  keywords: string;
}

export const PAGE_SEO_CONFIG: Record<PageId, PageSeoMeta> = {
  home: {
    title: "Royal Sisterhood AK 1 to 4 Bloodline | Griqua Royal House",
    description:
      "Support Royal Sisterhood AK 1 to 4 Bloodline, led by the Royal Princesses of King Adam Kok V in Mid Ennerdale for GBV relief, youth coding, and CSI impact.",
    keywords:
      "Royal Sisterhood AK 1 to 4 Bloodline, Griqua Royal House, King Adam Kok V, Mid Ennerdale NPO, South Africa women empowerment, CSI grants Johannesburg",
  },
  leadership: {
    title: "Adam Kok I–V Lineage & Royal Princesses | AK 1–4 Bloodline",
    description:
      "Explore the Adam Kok I–V Griqua bloodline and meet Founding Directors Princess Cornelia Julius, Princess Maggie Gibbs, and Princess May Paulsen.",
    keywords:
      "Adam Kok V sisters, Kaptein Adam Kok I IV, Princess Cornelia Eva Julius, Princess Maggie Kok Gibbs, Princess May Kok Paulsen, Griqua heritage South Africa",
  },
  programmes: {
    title: "6 National Flagship Programmes | Royal Sisterhood AK 1–4",
    description:
      "Discover 6 national initiatives spanning GBV safe havens, women coding labs, agri-business cooperatives, food security, trauma healing, and Griqua heritage.",
    keywords:
      "GBV safe haven Johannesburg, women coding academy South Africa, agri-business cooperative Gauteng, community food security Mid Ennerdale",
  },
  partners: {
    title: "Strategic Coalition Partners | Royal Sisterhood AK 1–4",
    description:
      "Partner with our delivery alliance: Changing Life Ministries, Future Coding Corp, Young Investments Holdings, and RSBC Trading across South Africa.",
    keywords:
      "Changing Life Ministries, Future Coding Corp, Young Investments Holdings, RSBC Trading, corporate CSI alliance South Africa",
  },
  support: {
    title: "GBV Emergency & Safe Haven Support | Royal Sisterhood AK 1–4",
    description:
      "Access 24/7 South African GBV crisis helplines (0800 428 428), confidential Mid Ennerdale relocation assistance, trauma counseling, and legal aid.",
    keywords:
      "GBV emergency helpline South Africa, 0800 428 428, safe haven shelter Johannesburg, Mid Ennerdale survivor support, domestic violence help",
  },
  "fund-us": {
    title: "CSI Donor Due Diligence & Capitec EFT | Royal Sisterhood",
    description:
      "Review CIPC Registration 2025/191780/07, B-BBEE SED compliance, impact modeling, and Capitec Bank EFT details to fund verifiable community impact.",
    keywords:
      "CIPC 2025/191780/07, B-BBEE SED South Africa, corporate CSI funding Gauteng, NLC grant partner, Capitec NPC donation",
  },
  gallery: {
    title: "Royal Archives & Community Gallery | Royal Sisterhood AK 1–4",
    description:
      "Browse verified historical portraits, King Adam Kok V assemblies, official NPC registration archives, and Mid Ennerdale grassroots outreach photography.",
    keywords:
      "Griqua Royal House photos, King Adam Kok V archive, Mid Ennerdale community outreach, Royal Sisterhood NPC certificate",
  },
  contact: {
    title: "Mid Ennerdale Executive Secretariat | Royal Sisterhood AK 1–4",
    description:
      "Connect with our Mid Ennerdale, Johannesburg headquarters on 2445 5th Avenue or contact Founding Directors directly for CSI grants and coalition MoUs.",
    keywords:
      "2445 5th Avenue Mid Ennerdale, Royal Sisterhood contact, Johannesburg Region G NPO, Griqua Royal Secretariat",
  },
};

function upsertMetaTag(attr: "name" | "property", key: string, content: string): void {
  if (typeof document === "undefined") return;
  let meta = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute(attr, key);
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", content);
}

function upsertCanonicalLink(href: string): void {
  if (typeof document === "undefined") return;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export const CANONICAL_ORIGIN = "https://www.royalsisterhood.org.za";

/**
 * Synchronizes document title, meta description, keywords, OpenGraph,
 * Twitter cards, and canonical URL dynamically for SPA views.
 */
export function syncPageSeo(page: PageId): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const meta = PAGE_SEO_CONFIG[page] || PAGE_SEO_CONFIG.home;
  const baseUrl = `${CANONICAL_ORIGIN}/`;
  const pageUrl = page === "home" ? baseUrl : `${baseUrl}#${page}`;

  document.title = meta.title;
  upsertMetaTag("name", "description", meta.description);
  upsertMetaTag("name", "keywords", meta.keywords);
  upsertMetaTag("property", "og:title", meta.title);
  upsertMetaTag("property", "og:description", meta.description);
  upsertMetaTag("property", "og:url", pageUrl);
  upsertMetaTag("name", "twitter:title", meta.title);
  upsertMetaTag("name", "twitter:description", meta.description);
  upsertCanonicalLink(baseUrl);
}
