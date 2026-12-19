import { readFileSync, existsSync } from "node:fs";
import { studies } from "../src/studies.js";
import assert from "node:assert/strict";

const origin = "https://sitessy.in";
const read = (file) => readFileSync("dist/" + file, "utf8");
const paths = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  ([, url]) => {
    assert.equal(new URL(url).origin, origin);
    return new URL(url).pathname;
  },
);
assert(paths.includes("/") && paths.includes("/about/"));
assert.equal(new Set(paths).size, paths.length);
const titles = new Set(),
  descriptions = new Set(),
  linked = new Set();
for (const path of paths) {
  const html = read(path.slice(1) + "index.html");
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const description = html.match(
    /<meta name="description" content="([^"]+)"/,
  )?.[1];
  assert(title?.includes("Sitessy") && !titles.has(title), path);
  assert(description && !descriptions.has(description), path);
  titles.add(title);
  descriptions.add(description);
  assert.equal(html.match(/<h1[\s>]/g)?.length, 1, path);
  assert(!html.includes("noindex"), path);
  assert(
    html.includes('<link rel="canonical" href="' + origin + path + '"'),
    path,
  );
  const graph = JSON.parse(
    html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1],
  )["@graph"];
  assert(
    graph.some(
      (node) =>
        node["@type"] === "WebSite" &&
        node.name === "Sitessy" &&
        node.url === origin + "/",
    ),
  );
  assert(
    graph.some(
      (node) => node["@type"] === "Organization" && node.name === "Sitessy",
    ),
  );
  assert(graph.some((node) => node.url === origin + path));
  for (const [, href] of html.matchAll(/<a\b[^>]*?href="(\/[^"]*)"/g)) {
    const target = new URL(href, origin);
    assert(paths.includes(target.pathname), path + " -> " + href);
    if (target.hash)
      assert(
        read(target.pathname.slice(1) + "index.html").includes(
          'id="' + target.hash.slice(1) + '"',
        ),
        href,
      );
    linked.add(target.pathname);
  }
  for (const [, file] of html.matchAll(/<img\b[^>]*?src="(\/[^"]+)"/g))
    assert(existsSync("dist" + file), file);
}
for (const path of paths) assert(linked.has(path), path + " is orphaned");
for (const file of ["admin/index.html", "404.html"])
  assert(read(file).includes("noindex"));
assert(read("robots.txt").includes("Sitemap: " + origin + "/sitemap.xml"));
console.log(paths.length + " public pages passed SEO checks");

for (const { slug, repo, service } of studies) {
  const path = "/work/" + slug + "/";
  assert(paths.includes(path));
  const html = read(path.slice(1) + "index.html");
  assert(html.includes("https://github.com/Harish-Raja-R/" + repo));
  assert(html.includes('href="/contact/?service=' + service + '"'));
  assert(html.includes('"@type":"Article"'));
  for (const file of [
    "index.html",
    "about/index.html",
    service + "/index.html",
  ])
    assert(read(file).includes('href="' + path + '"'));
}
