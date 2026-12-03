import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const SITE = "https://one-day-reset.factya.app";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

function meta(property, attr = "property") {
  const pattern = new RegExp(`<meta[^>]*${attr}="${property}"[^>]*content="([^"]*)"`, "s");
  return html.match(pattern)?.[1] ?? "";
}

function pngSize(name) {
  const bytes = readFileSync(new URL(`../public/${name}`, import.meta.url));
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

describe("share metadata", () => {
  it("uses absolute English defaults that scrapers can read without JavaScript", () => {
    expect(html).toMatch(/<html lang="en">/);
    expect(html).toMatch(/<title>One-Day Protocol — Fix your entire life in 1 day<\/title>/);
    expect(meta("description", "name")).toContain("morning, day, and evening");
    expect(html).toContain(`<link rel="canonical" href="${SITE}/" />`);
    expect(meta("og:type")).toBe("website");
    expect(meta("og:site_name")).toBe("One-Day Protocol");
    expect(meta("og:title")).toBe("One-Day Protocol — Fix your entire life in 1 day");
    expect(meta("og:description")).toContain("Dan Koe");
    expect(meta("og:url")).toBe(`${SITE}/`);
    expect(meta("og:image")).toBe(`${SITE}/og.png?v=2`);
    expect(meta("og:image:width")).toBe("1200");
    expect(meta("og:image:height")).toBe("630");
    expect(meta("og:image:alt")).toContain("astronaut");
    expect(meta("og:locale")).toBe("en_US");
    expect(html).toContain('property="og:locale:alternate" content="ko_KR"');
    expect(html).toContain('property="og:locale:alternate" content="ja_JP"');
    expect(html).toContain('property="og:locale:alternate" content="zh_CN"');
    expect(meta("twitter:card", "name")).toBe("summary_large_image");
    expect(meta("twitter:title", "name")).toBe("One-Day Protocol — Fix your entire life in 1 day");
    expect(meta("twitter:image", "name")).toBe(`${SITE}/og.png?v=2`);
    expect(html).toContain(`${SITE}/apple-touch-icon.png`);
    expect(readFileSync(new URL("../public/CNAME", import.meta.url), "utf8").trim()).toBe(
      "one-day-reset.factya.app",
    );
  });

  it("ships a 1200x630 PNG and a 180x180 touch icon", () => {
    expect(pngSize("og.png")).toEqual({ width: 1200, height: 630 });
    expect(pngSize("apple-touch-icon.png")).toEqual({ width: 180, height: 180 });
  });
});
