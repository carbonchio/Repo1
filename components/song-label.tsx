export function SongLabel({ title, artist, videoId }: { title: string; artist: string; videoId: string | null }) {
  return (
    <div className="song-label">
      <span className="song-title">{title}</span>
      <span className="song-meta">
        {artist && <span>{artist}</span>}
        {videoId && (
          <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">
            Ascolta<span className="sr"> {title} su YouTube</span>
          </a>
        )}
      </span>
    </div>
  );
}
