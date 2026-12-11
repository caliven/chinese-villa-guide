/**
 * 宿主把插件挂在 / 时，子应用里的 ./scheme、./data、./photos 等相对地址会指错。
 * 安装后把 ./xxx 与裸相对路径改写到该别墅的资源前缀。
 */

type FetchLike = typeof fetch;

let previousFetch: FetchLike | null = null;
let activeBase: string | null = null;

export function villaAssetBase(): string | null {
  return activeBase;
}

export function installVillaAssetBase(base: string) {
  const normalized = base.endsWith("/") ? base : `${base}/`;
  if (previousFetch) uninstallVillaAssetBase();
  activeBase = normalized;
  previousFetch = window.fetch.bind(window);
  window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === "string") {
      return previousFetch!(rewriteVillaAssetUrl(input, normalized), init);
    }
    if (input instanceof URL) {
      return previousFetch!(rewriteVillaAssetUrl(input.href, normalized), init);
    }
    return previousFetch!(input, init);
  }) as FetchLike;
}

export function uninstallVillaAssetBase() {
  if (previousFetch) {
    window.fetch = previousFetch;
    previousFetch = null;
  }
  activeBase = null;
}

export function rewriteVillaAssetUrl(url: string, base = activeBase): string {
  if (!base) return url;
  if (/^(https?:|data:|blob:|\/\/)/i.test(url)) return url;
  if (url.startsWith("/__") || url.startsWith("/@") || url.startsWith("/node_modules")) return url;
  if (url.startsWith("./")) return base + url.slice(2);
  // 裸相对：scheme/、data/、photos/、api/、terrain/
  if (/^(scheme|data|photos|api|terrain|original-materials|duplex-materials)\b/.test(url)) return base + url;
  return url;
}

/** 把挂载根内仍写着 ./ 的 src／href 改成绝对前缀。 */
export function rewriteMountedAssetAttrs(root: ParentNode, base: string) {
  const normalized = base.endsWith("/") ? base : `${base}/`;
  root.querySelectorAll<HTMLElement>("[src], [href]").forEach(el => {
    for (const attr of ["src", "href"] as const) {
      const value = el.getAttribute(attr);
      if (!value || !value.startsWith("./")) continue;
      el.setAttribute(attr, normalized + value.slice(2));
    }
  });
}
