import type { ComponentProps } from "react";

/** Resolve public files and ordinary anchors beneath the deployment base. */
export function siteUrl(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const base = import.meta.env.BASE_URL;
  if (base === "/" || path.startsWith(base)) return path;
  return `${base}${path.slice(1)}`;
}

export function SiteAnchor({ href, ...props }: ComponentProps<"a">) {
  return <a {...props} href={href === undefined ? undefined : siteUrl(href)} />;
}
