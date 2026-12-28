"use client";

import React, { useEffect, useRef, useState } from "react";
import { FaPlay, FaVolumeUp } from "react-icons/fa";
import { getCloudinaryVideoPosterUrl } from "../lib/mediaOptimize";

export default function GlossixVideoThumb({
  url,
  title,
  hasAudio = false,
  eager = false,
  thumbClassName = "",
  playBtnClassName = "",
}) {
  const [hovered, setHovered] = useState(false);
  const timerRef = useRef(null);
  const posterUrl = getCloudinaryVideoPosterUrl(url, 560);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setHovered(true), 180);
  };

  const handleMouseLeave = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setHovered(false);
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ position: "relative", width: "100%", height: "100%", background: "#091322" }}
    >
      {hovered ? (
        <video
          src={url}
          poster={posterUrl || undefined}
          className={thumbClassName}
          muted
          playsInline
          autoPlay
          loop
          preload="auto"
        />
      ) : posterUrl ? (
        <img
          src={posterUrl}
          alt={title || "Glossix Design Video Reel"}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className={thumbClassName}
        />
      ) : (
        <video
          src={url}
          className={thumbClassName}
          muted
          playsInline
          preload="metadata"
        />
      )}

      {!hovered && (
        <div className={playBtnClassName} aria-hidden="true">
          <FaPlay style={{ fontSize: "1.35rem", marginLeft: "3px" }} />
        </div>
      )}

      <span
        style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          background: "rgba(9, 19, 34, 0.82)",
          backdropFilter: "blur(4px)",
          color: "#f3d082",
          border: "1px solid rgba(212, 175, 55, 0.55)",
          borderRadius: "999px",
          padding: "3px 10px",
          fontSize: "0.7rem",
          fontWeight: 700,
          letterSpacing: "0.06em",
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          pointerEvents: "none",
        }}
      >
        {hasAudio && <FaVolumeUp size={10} />}
        {hasAudio ? "REEL • AUDIO" : "REEL"}
      </span>
    </div>
  );
}
