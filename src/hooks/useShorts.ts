import { useEffect, useState } from "react";
import { savedShorts, type ShortVideo } from "../data/shorts";

const fallback = { ids: savedShorts.map(video => video.id), videos: savedShorts };

export function useShortsPortfolio() {
  const [portfolio, setPortfolio] = useState(fallback);

  useEffect(() => {
    const request = new AbortController();
    fetch("/api/shorts", { signal: request.signal, headers: { Accept: "application/json" } })
      .then(response => response.ok ? response.json() : null)
      .then((result: { ids?: unknown; videos?: ShortVideo[] } | null) => {
        if (!Array.isArray(result?.ids) || request.signal.aborted) return;
        const ids = [...new Set(result.ids.filter((id): id is string =>
          typeof id === "string" && /^[\w-]{11}$/.test(id)))];
        if (!ids.length) return;
        const byId = new Map(savedShorts.map(video => [video.id, video]));
        for (const video of result.videos ?? []) {
          if (typeof video.title === "string" && video.title.trim() && Number.isFinite(Date.parse(video.uploadDate))) {
            byId.set(video.id, video);
          }
        }
        // Only mark up videos actually present in this gallery.
        setPortfolio({ ids, videos: ids.flatMap(id => byId.get(id) ?? []) });
      })
      .catch(() => {
        // Static builds can show the channel's saved portfolio.
      });
    return () => request.abort();
  }, []);

  return portfolio;
}

export function useShorts() {
  return useShortsPortfolio().ids;
}
