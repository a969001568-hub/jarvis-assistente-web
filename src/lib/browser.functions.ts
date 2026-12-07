import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const searchTheWeb = createServerFn({ method: "GET" })
  .inputValidator((raw: unknown) => z.object({ q: z.string().trim().min(1).max(300) }).parse(raw))
  .handler(async ({ data }) => {
    const { searchWeb } = await import("./web-search.server");
    const results = await searchWeb(data.q, 10, 5);
    return { results: results.map((r) => ({ title: r.title, url: r.url, snippet: r.snippet })) };
  });
