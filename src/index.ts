import { useEffect, useState } from "react";
import { getNowPlaying } from "./lib";
import type { Options, State } from "./types";

/**
 * Stream a ListenBrainz user's currently playing song.
 *
 * @param username The ListenBrainz user to track
 * @param options  `interval`, `imageSize`, `enabled`, `token` (all optional)
 *
 * @example
 * const listenBrainz = useListenBrainz('yiliya');
 * if (listenBrainz.status === 'playing') console.log(listenBrainz.song.name);
 */
export function useListenBrainz(
  username: string,
  { interval = 15_000, imageSize = 500, enabled = true, token }: Options = {},
): State {
  const [result, setResult] = useState<{ user: string; state: State } | null>(
    null,
  );

  useEffect(() => {
    if (!username || !enabled) return;

    let cancelled = false;
    let controller: AbortController | undefined;

    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        const state = await getNowPlaying(username, {
          imageSize,
          token,
          signal: controller.signal,
        });
        if (!cancelled) setResult({ user: username, state });
      } catch (err) {
        if (cancelled || (err as Error)?.name === "AbortError") return;
        const error = err instanceof Error ? err : new Error(String(err));
        setResult((prev) =>
          prev?.user === username && prev.state.status !== "error"
            ? prev
            : { user: username, state: { status: "error", song: null, error } },
        );
      }
    };

    load();

    const onVisible = () => document.visibilityState === "visible" && load();
    const timer = interval > 0 ? setInterval(onVisible, interval) : undefined;
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      controller?.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [username, enabled, interval, imageSize, token]);

  return result?.user === username
    ? result.state
    : { status: "connecting", song: null };
}

export { getNowPlaying, parseSong, ListenBrainzError } from "./lib";
export * from "./types";
