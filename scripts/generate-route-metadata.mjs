import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createServer } from "vite";

const outputDir = join(process.cwd(), "dist", "public");
const origin = "https://lust-dev-portfolio.zone.id";
const locales = [
  { code: "fr", htmlLang: "fr", ogLocale: "fr_FR", prefix: "" },
  { code: "en", htmlLang: "en", ogLocale: "en_US", prefix: "/en" },
  { code: "es", htmlLang: "es", ogLocale: "es_ES", prefix: "/es" },
  { code: "ht", htmlLang: "ht", ogLocale: "ht_HT", prefix: "/ht" },
];
const pages = [
  {
    suffix: "",
    titles: {
      fr: "Lusty Joseph Gregoire — LUST DEV Portfolio",
      en: "Lusty Joseph Gregoire — LUST DEV Portfolio",
      es: "Lusty Joseph Gregoire — LUST DEV Portfolio",
      ht: "Lusty Joseph Gregoire — LUST DEV Portfolio",
    },
    descriptions: {
      fr: "Lusty Joseph Gregoire, connu sous le nom de LUST DEV : portfolio de développement web, bots, outils, automatisation et projets open source.",
      en: "Lusty Joseph Gregoire, known as LUST DEV: a portfolio of web development, bots, tools, automation, and open source projects.",
      es: "Lusty Joseph Gregoire, conocido como LUST DEV: portafolio de desarrollo web, bots, herramientas, automatización y proyectos open source.",
      ht: "Lusty Joseph Gregoire, yo konnen sou non LUST DEV: pòtfèy devlopman web, bot, zouti, otomatik ak pwojè open source.",
    },
  },
  {
    suffix: "/cgu",
    titles: {
      fr: "Conditions générales d’utilisation — LUST DEV",
      en: "Terms of Use — LUST DEV",
      es: "Términos de uso — LUST DEV",
      ht: "Kondisyon itilizasyon — LUST DEV",
    },
    descriptions: {
      fr: "Consultez les conditions générales d’utilisation du portfolio public de LUST DEV.",
      en: "Read the terms governing use of the public LUST DEV portfolio and its open project pages.",
      es: "Consulta las condiciones de uso del portafolio público de LUST DEV y sus proyectos abiertos.",
      ht: "Li kondisyon pou itilize pòtfèy piblik LUST DEV la ak paj pwojè li yo.",
    },
  },
  {
    suffix: "/confidentialite",
    titles: {
      fr: "Politique de confidentialité — LUST DEV",
      en: "Privacy Policy — LUST DEV",
      es: "Política de privacidad — LUST DEV",
      ht: "Règleman sou konfidansyalite — LUST DEV",
    },
    descriptions: {
      fr: "Découvrez les données traitées, les cookies et les choix de confidentialité du portfolio LUST DEV.",
      en: "Learn about data processing, cookies, and privacy choices on the LUST DEV portfolio.",
      es: "Conoce el tratamiento de datos, las cookies y las opciones de privacidad del portafolio LUST DEV.",
      ht: "Aprann sou tretman done, cookies ak chwa konfidansyalite nan pòtfèy LUST DEV la.",
    },
  },
];

pages.push(
  {
    suffix: "/projects/devkit",
    titles: {
      fr: "Devkit — Boîte à outils TypeScript | LUST DEV",
      en: "Devkit — TypeScript Developer Toolbox | LUST DEV",
      es: "Devkit — Caja de herramientas TypeScript | LUST DEV",
      ht: "Devkit — Bwat zouti TypeScript | LUST DEV",
    },
    descriptions: {
      fr: "Étude de cas Devkit : boîte à outils TypeScript locale pour JSON, Base64, UUID, JWT, hash et timestamps.",
      en: "Devkit case study: a local-first TypeScript toolbox for JSON, Base64, UUID, JWT, hashes, and timestamps.",
      es: "Estudio de caso de Devkit: caja TypeScript local para JSON, Base64, UUID, JWT, hashes y marcas de tiempo.",
      ht: "Etid ka Devkit: yon bwat zouti TypeScript lokal pou JSON, Base64, UUID, JWT, hash ak timestamps.",
    },
  },
  {
    suffix: "/projects/savage-hack-check",
    titles: {
      fr: "SavageHackCheck — Étude de cas Python | LUST DEV",
      en: "SavageHackCheck — Python Verification Case Study | LUST DEV",
      es: "SavageHackCheck — Estudio de caso de verificación Python | LUST DEV",
      ht: "SavageHackCheck — Etid ka verifikasyon Python | LUST DEV",
    },
    descriptions: {
      fr: "Étude de cas SavageHackCheck : scripts Python, vérification et automatisation pratique.",
      en: "SavageHackCheck case study: Python scripts, checks, and practical automation.",
      es: "Estudio de caso de SavageHackCheck: scripts Python, comprobaciones y automatización práctica.",
      ht: "Etid ka SavageHackCheck: script Python, verifikasyon ak otomatik pratik.",
    },
  },
  {
    suffix: "/projects/goku-md",
    titles: {
      fr: "GOKU-MD — Étude de cas open source | LUST DEV",
      en: "GOKU-MD — Open Source JavaScript Case Study | LUST DEV",
      es: "GOKU-MD — Estudio de caso JavaScript open source | LUST DEV",
      ht: "GOKU-MD — Etid ka JavaScript open source | LUST DEV",
    },
    descriptions: {
      fr: "Étude de cas GOKU-MD : expérimentation JavaScript, open source et communauté.",
      en: "GOKU-MD case study: JavaScript experimentation, open source, and community.",
      es: "Estudio de caso de GOKU-MD: experimentación JavaScript, código abierto y comunidad.",
      ht: "Etid ka GOKU-MD: eksperyans JavaScript, open source ak kominote teknoloji LUST DEV la.",
    },
  },
);

function escaped(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}
function setTag(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`Missing ${label} in generated HTML`);
  return html.replace(pattern, replacement);
}
function routeFor(locale, suffix) {
  return `${locale.prefix}${suffix}` || "/";
}

const notFoundMetadata = {
  fr: { title: "Page introuvable — LUST DEV", description: "Cette page du portfolio LUST DEV est introuvable." },
  en: { title: "Page not found — LUST DEV", description: "This LUST DEV portfolio page could not be found." },
  es: { title: "Página no encontrada — LUST DEV", description: "No se encontró esta página del portafolio LUST DEV." },
  ht: { title: "Paj la pa jwenn — LUST DEV", description: "Paj sa a nan pòtfèy LUST DEV la pa jwenn." },
};

const htmlTemplate = await readFile(join(outputDir, "index.html"), "utf8");
const sitemapItems = [];
const vite = await createServer({
  configFile: join(process.cwd(), "vite.config.ts"),
  mode: "production",
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  logLevel: "error",
});

try {
  const { render } = await vite.ssrLoadModule("/src/entry-server.tsx");
  for (const page of pages) {
    const alternates = locales.map((locale) => ({
      locale,
      url: `${origin}${routeFor(locale, page.suffix)}`,
    }));
    const xDefaultUrl = `${origin}${routeFor(locales[0], page.suffix)}`;
    const alternateTags = [
      ...alternates.map(({ locale, url }) => `    <link rel="alternate" hreflang="${locale.code}" href="${url}" />`),
      `    <link rel="alternate" hreflang="x-default" href="${xDefaultUrl}" />`,
    ].join("\n");

    for (const { locale } of alternates) {
      const route = routeFor(locale, page.suffix);
      const canonical = `${origin}${route}`;
      let html = htmlTemplate;
      html = setTag(html, /<html lang="[^"]+">/, `<html lang="${locale.htmlLang}">`, "html lang");
      html = setTag(html, /<title>[^<]*<\/title>/, `<title>${escaped(page.titles[locale.code])}</title>`, "title");
      html = setTag(html, /<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escaped(page.descriptions[locale.code])}" />`, "description");
      html = setTag(html, /<meta property="og:locale" content="[^"]*"\s*\/>/, `<meta property="og:locale" content="${locale.ogLocale}" />`, "Open Graph locale");
      html = setTag(html, /<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escaped(page.titles[locale.code])}" />`, "Open Graph title");
      html = setTag(html, /<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escaped(page.descriptions[locale.code])}" />`, "Open Graph description");
      html = setTag(html, /<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonical}" />`, "Open Graph URL");
      html = setTag(html, /<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escaped(page.titles[locale.code])}" />`, "Twitter title");
      html = setTag(html, /<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escaped(page.descriptions[locale.code])}" />`, "Twitter description");
      html = setTag(html, /<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`, "canonical");
      html = setTag(html, /<\/head>/, `${alternateTags}\n  </head>`, "head end");
      html = html.replaceAll('src="./', "src=\"/").replaceAll('href="./', "href=\"/");
      html = html.replace('"inLanguage": "fr-FR"', `"inLanguage": "${locale.code === "ht" ? "ht-HT" : locale.code === "en" ? "en" : locale.code === "es" ? "es" : "fr-FR"}"`);
      const renderedBody = render(route);
      if (!renderedBody.includes("<main")) throw new Error(`Prerendered body missing main landmark for ${route}`);
      html = setTag(html, /<div id="root"><\/div>/, `<div id="root">${renderedBody}</div>`, "React root");

      const filePath = route === "/" ? join(outputDir, "index.html") : join(outputDir, `${route.slice(1)}.html`);
      await mkdir(dirname(filePath), { recursive: true });
      await writeFile(filePath, html);
      sitemapItems.push({ route, alternatives: alternates });
    }
  }

  for (const locale of locales) {
    const route = routeFor(locale, "/404");
    const metadata = notFoundMetadata[locale.code];
    const canonical = `${origin}${route}`;
    let html = htmlTemplate;
    html = setTag(html, /<html lang="[^"]+">/, `<html lang="${locale.htmlLang}">`, "404 html lang");
    html = setTag(html, /<title>[^<]*<\/title>/, `<title>${escaped(metadata.title)}</title>`, "404 title");
    html = setTag(html, /<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escaped(metadata.description)}" />`, "404 description");
    html = setTag(html, /<meta name="robots" content="[^"]*"\s*\/>/, '<meta name="robots" content="noindex, nofollow" />', "404 robots");
    html = setTag(html, /<meta property="og:locale" content="[^"]*"\s*\/>/, `<meta property="og:locale" content="${locale.ogLocale}" />`, "404 Open Graph locale");
    html = setTag(html, /<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escaped(metadata.title)}" />`, "404 Open Graph title");
    html = setTag(html, /<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escaped(metadata.description)}" />`, "404 Open Graph description");
    html = setTag(html, /<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonical}" />`, "404 Open Graph URL");
    html = setTag(html, /<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escaped(metadata.title)}" />`, "404 Twitter title");
    html = setTag(html, /<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escaped(metadata.description)}" />`, "404 Twitter description");
    html = setTag(html, /<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`, "404 canonical");
    html = html.replaceAll('src="./', 'src="/').replaceAll('href="./', 'href="/');
    const renderedBody = render(route);
    if (!renderedBody.includes("404")) throw new Error(`Prerendered 404 body missing for ${route}`);
    html = setTag(html, /<div id="root"><\/div>/, `<div id="root">${renderedBody}</div>`, "404 React root");
    const filePath = locale.prefix ? join(outputDir, locale.code, "404.html") : join(outputDir, "404.html");
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, html);
  }
} finally {
  await vite.close();
}

const urlEntries = sitemapItems.map(({ route, alternatives }) => {
  const languages = alternatives.map(({ locale, url }) => `    <xhtml:link rel="alternate" hreflang="${locale.code}" href="${url}" />`).join("\n");
  const frenchRoute = route.replace(/^\/(?:en|es|ht)(?=\/|$)/, "") || "/";
  const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${frenchRoute}" />`;
  return `  <url>\n    <loc>${origin}${route}</loc>\n${languages}\n${xDefault}\n  </url>`;
}).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlEntries}\n</urlset>\n`;
await writeFile(join(outputDir, "sitemap.xml"), sitemap);
