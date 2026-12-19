import { studies } from "../studies";
import { projects, services, articles } from "../content";
export function GET() {
  const paths = [
    "",
    "about/",
    ...studies.map((s) => "work/" + s.slug + "/"),
    "contact/",
    "privacy/",
    ...[...projects, ...services, ...articles].map((x) => x[1] + "/"),
  ];
  return new Response(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      paths
        .map((p) => "<url><loc>https://sitessy.in/" + p + "</loc></url>")
        .join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
}
