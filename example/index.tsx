import { useState } from "react";
import { createRoot } from "react-dom/client";
import { useListenBrainz } from "use-listenbrainz";

const NowPlaying = ({ username }: { username: string }) => {
  const listenBrainz = useListenBrainz(username);

  if (listenBrainz.status === "connecting") return <p>Loading…</p>;
  if (listenBrainz.status === "error")
    return <p>Could not load: {listenBrainz.error.message}</p>;
  if (!listenBrainz.song)
    return <p>{username} hasn't listened to anything yet</p>;

  const { song } = listenBrainz;
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      {song.art && (
        <img
          src={song.art}
          alt=""
          width={96}
          height={96}
          style={{ borderRadius: 8 }}
          onError={(e) => (e.currentTarget.style.visibility = "hidden")}
        />
      )}
      <div>
        <small>
          {listenBrainz.status === "playing" ? "Now playing" : "Last played"}
        </small>
        <div style={{ fontWeight: 600 }}>
          {song.url ? <a href={song.url}>{song.name}</a> : song.name}
        </div>
        <div>
          {song.artist}
          {song.album && ` · ${song.album}`}
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const [username, setUsername] = useState("yiliya");
  return (
    <>
      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="ListenBrainz username"
      />
      <hr />
      <NowPlaying username={username} />
    </>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
