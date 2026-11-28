import * as cheerio from "cheerio";

export const MAX_CHARS = 12_000;

export function htmlToText(html: string, max = MAX_CHARS): string {
  const $ = cheerio.load(html);
  $("script, style, nav, footer, header, noscript, svg, iframe, form").remove();
  // Block elements become line breaks so words from adjacent cells don't fuse.
  $("br, p, div, li, tr, h1, h2, h3, h4, h5, h6, td, th").after(" ");
  return $("body").text().replace(/\s+/g, " ").trim().slice(0, max);
}

/** Normalise for evidence matching: lowercase, straight quotes/dashes, single spaces. */
export const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
