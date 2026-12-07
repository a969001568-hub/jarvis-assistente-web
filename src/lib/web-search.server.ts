export type Source = { title: string; url: string; snippet: string };

const decode = (s: string) =>
  s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

async function rss(url: string, limit: number): Promise<Source[]> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (X11; CrOS x86_64) Chrome/126" }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return [];
    const xml = await res.text();
    const out: Source[] = [];
    for (const item of xml.match(/<item>[\s\S]*?<\/item>/g) ?? []) {
      const get = (tag: string) => decode(item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))?.[1] ?? "");
      const link = get("link");
      const title = get("title");
      if (title && link.startsWith("http")) out.push({ title, url: link, snippet: get("description").slice(0, 300) });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

export async function searchWeb(q: string, webLimit = 5, newsLimit = 3): Promise<Source[]> {
  const enc = encodeURIComponent(q);
  const [web, news] = await Promise.all([
    rss(`https://www.bing.com/search?format=rss&setlang=pt-BR&cc=BR&q=${enc}`, webLimit),
    rss(`https://news.google.com/rss/search?q=${enc}&hl=pt-BR&gl=BR&ceid=BR:pt-419`, newsLimit),
  ]);
  return [...web, ...news];
}
