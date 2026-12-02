import { useEffect, useState, type CSSProperties } from "react";

const desktopDrops = Array.from({ length: 42 }, (_, index) => index);
const compactDrops = Array.from({ length: 24 }, (_, index) => index);
const desktopStars = Array.from({ length: 9 }, (_, index) => index);
const compactStars = Array.from({ length: 4 }, (_, index) => index);

export default function GlobalParticles() {
  const [compact, setCompact] = useState(() => (
    typeof window !== "undefined" && window.matchMedia("(max-width: 640px)").matches
  ));

  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  const drops = compact ? compactDrops : desktopDrops;
  const stars = compact ? compactStars : desktopStars;

  return (
    <div className="global-particles" aria-hidden="true">
      {drops.map(index => (
        <span
          className="rain-drop"
          key={`drop-${index}`}
          style={{
            "--rain-x": `${(index * 37) % 100}%`,
            "--rain-delay": `${(index % 13) * -0.42}s`,
            "--rain-duration": `${3.6 + (index % 7) * 0.38}s`,
            "--rain-length": `${12 + (index % 5) * 7}px`,
            "--rain-opacity": `${0.16 + (index % 4) * 0.08}`,
          } as CSSProperties}
        />
      ))}
      {stars.map(index => (
        <span
          className="falling-star"
          key={`star-${index}`}
          style={{
            "--star-x": `${8 + ((index * 31) % 88)}%`,
            "--star-delay": `${(index % 7) * -1.8}s`,
            "--star-duration": `${5.5 + (index % 4) * 0.9}s`,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
