import { useState } from "react";

export default function MusicArtwork({ item, className }) {
  const [failedImage, setFailedImage] = useState(null);
  const title = item.title || item.label || "Music";
  if (!item.image || item.image === failedImage) {
    return (
      <div
        className={`${className} artworkFallback`}
        role="img"
        aria-label={`${title} artwork unavailable`}
      >
        {title.slice(0, 1).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      className={className}
      src={item.image}
      alt={`${title} artwork`}
      loading="lazy"
      onError={() => setFailedImage(item.image)}
    />
  );
}
