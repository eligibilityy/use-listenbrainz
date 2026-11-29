export interface Song {
  /** Track title */
  name: string;
  /** Artist name as submitted */
  artist: string;
  /** Album / release name */
  album: string | null;
  /** Cover Art Archive image URL. Can 404 if the release has no art, so add an onError fallback */
  art: string | null;
  /** MusicBrainz page for the track when ListenBrainz could identify it */
  url: string | null;
  /** When the listen was recorded */
  listenedAt: Date | null;
  /** MusicBrainz recording ID */
  trackMbid: string | null;
  /** MusicBrainz release ID */
  albumMbid: string | null;
}

export type State =
  | {
      status: "connecting";
      song: null;
    }
  | {
      status: "error";
      song: null;
      error: Error;
    }
  | {
      status: "idle";
      song: Song | null;
    }
  | {
      status: "playing";
      song: Song;
    };

export type ImageSize = 250 | 500 | 1200;

export interface Options {
  /** How long between each check, default is 15000 */
  interval?: number;
  /** Cover art size in px, default is 500 */
  imageSize?: ImageSize;
  /** Set to `false` to pause fetching, default is `true` */
  enabled?: boolean;
  /**
   * ListenBrainz user token. THIS IS NOT NEEDED! Listens are
   * already public, and a token only raises rate limits.
   * Don't put your personal token in a public site.
   */
  token?: string;
}

export interface Listen {
  listened_at?: number;
  playing_now?: boolean;
  track_metadata: {
    artist_name: string;
    track_name: string;
    release_name?: string;
    additional_info?: {
      recording_mbid?: string;
      release_mbid?: string;
      [key: string]: unknown;
    };
    mbid_mapping?: {
      recording_mbid?: string;
      release_mbid?: string;
      caa_id?: number;
      caa_release_mbid?: string;
      [key: string]: unknown;
    };
  };
}

export interface ListensResponse {
  payload: {
    count: number;
    listens: Listen[];
  };
}
