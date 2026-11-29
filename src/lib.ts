import type {
  ImageSize,
  Listen,
  ListensResponse,
  Options,
  Song,
} from "./types";

const API = "https://api.listenbrainz.org/1";
const COVER_ART = "https://coverartarchive.org";

export class ListenBrainzError extends Error {
  constructor(
    message: string,
    /**
     * HTTP status
     */
    public readonly status: number,
  ) {
    super(message);
    this.name = "ListenBrainzError";
  }
}

async function get(
  path: string,
  token?: string,
  signal?: AbortSignal,
): Promise<ListensResponse> {
  const res = await fetch(API + path, {
    signal,
    headers: token ? { Authorization: `Token ${token}` } : undefined,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ListenBrainzError(
      body?.error ?? `ListenBrainz request failed (${res.status})`,
      res.status,
    );
  }

  return res.json();
}

export function parseSong(listen: Listen, imageSize: ImageSize = 500): Song {
  const meta = listen.track_metadata;
  const info = meta.additional_info ?? {};
  const mapping = meta.mbid_mapping;

  const trackMbid = mapping?.recording_mbid ?? info.recording_mbid ?? null;
  const albumMbid = mapping?.release_mbid ?? info.release_mbid ?? null;

  let art: string | null = null;
  if (mapping?.caa_release_mbid && mapping.caa_id) {
    // ListenBrainz already matched this listen to a specific image
    art = `${COVER_ART}/release/${mapping.caa_release_mbid}/${mapping.caa_id}-${imageSize}.jpg`;
  } else if (albumMbid) {
    art = `${COVER_ART}/release/${albumMbid}/front-${imageSize}`;
  }

  return {
    name: meta.track_name,
    artist: meta.artist_name,
    album: meta.release_name ?? null,
    art,
    url: trackMbid ? `https://musicbrainz.org/recording/${trackMbid}` : null,
    listenedAt: listen.listened_at ? new Date(listen.listened_at * 1000) : null,
    trackMbid,
    albumMbid,
  };
}

/**
 * Fetch what a user is listening to now. If nothing is playing,
 * returns their most recent listen with `status: 'idle'`.
 */
export async function getNowPlaying(
  username: string,
  {
    imageSize,
    token,
    signal,
  }: Pick<Options, "imageSize" | "token"> & { signal?: AbortSignal } = {},
): Promise<
  { status: "playing"; song: Song } | { status: "idle"; song: Song | null }
> {
  const user = `/user/${encodeURIComponent(username)}`;

  const now = await get(`${user}/playing-now`, token, signal);
  if (now.payload.listens[0]) {
    return {
      status: "playing",
      song: parseSong(now.payload.listens[0], imageSize),
    };
  }

  const recent = await get(`${user}/listens?count=1`, token, signal);
  const last = recent.payload.listens[0];
  return { status: "idle", song: last ? parseSong(last, imageSize) : null };
}
