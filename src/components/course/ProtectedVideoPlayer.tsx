"use client";

import React, { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, AlertTriangle, ShieldAlert, Headphones } from "lucide-react";

interface ProtectedVideoPlayerProps {
  partId: string;
  playbackUrl: string;
  watermarkLabel: string;
  initialSeconds?: number;
  onProgress?: (seconds: number, percent: number) => void;
  onEnded?: () => void;
}

export function ProtectedVideoPlayer({
  partId,
  playbackUrl,
  watermarkLabel,
  initialSeconds = 0,
  onProgress,
  onEnded,
}: ProtectedVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tampered, setTampered] = useState(false);
  const [pos, setPos] = useState({ top: 18, left: 16, rotate: -6 });

  // Move dynamic watermark every 5 seconds
  useEffect(() => {
    const id = setInterval(() => {
      setPos({
        top: 12 + Math.floor(Math.random() * 68),
        left: 10 + Math.floor(Math.random() * 60),
        rotate: -10 + Math.floor(Math.random() * 20),
      });
    }, 5000);
    return () => clearInterval(id);
  }, []);

  // Tamper check: pause video & log if watermark is removed, hidden, or shrunk
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const triggerTamper = (reason: string) => {
      setTampered(true);
      videoRef.current?.pause();
      fetch("/api/course/tamper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partId, eventType: "watermark_tamper", reason }),
      }).catch(() => {});
    };

    const observer = new MutationObserver(() => {
      const wm = watermarkRef.current;
      if (!wm || !container.contains(wm)) {
        triggerTamper("watermark_removed");
        return;
      }
      const style = window.getComputedStyle(wm);
      const rect = wm.getBoundingClientRect();
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        Number(style.opacity) < 0.1 ||
        rect.width < 20 ||
        rect.height < 10
      ) {
        triggerTamper("watermark_hidden_or_resized");
      }
    });

    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class", "hidden"],
    });

    return () => observer.disconnect();
  }, [partId]);

  // Resume from last watched second
  useEffect(() => {
    const video = videoRef.current;
    if (!video || initialSeconds <= 0) return;
    const handleLoaded = () => {
      if (initialSeconds < video.duration - 5) {
        video.currentTime = initialSeconds;
      }
    };
    video.addEventListener("loadedmetadata", handleLoaded);
    return () => video.removeEventListener("loadedmetadata", handleLoaded);
  }, [initialSeconds]);

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const isIframeEmbed =
    playbackUrl.includes("youtube-nocookie.com/embed/") ||
    playbackUrl.includes("youtube.com/embed/") ||
    playbackUrl.includes("player.vimeo.com/video/") ||
    playbackUrl.includes("drive.google.com/file/d/");

  const isAudioOnly = /\.(mp3|wav|m4a|ogg|aac)(\?|$)/i.test(playbackUrl);

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black select-none border-2 border-forest/20 shadow-xl"
    >
      {isIframeEmbed ? (
        <iframe
          src={playbackUrl}
          title="InstantKA Lesson Player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      ) : isAudioOnly ? (
        <div className="h-full w-full bg-gradient-to-br from-[#0D1333] via-[#141B5E] to-[#2563EB] flex flex-col items-center justify-center p-6 text-white gap-5">
          <span className="h-16 w-16 rounded-2xl bg-[#C9F269] text-[#141B5E] flex items-center justify-center shadow-xl">
            <Headphones className="h-8 w-8" />
          </span>
          <div className="text-center space-y-1">
            <p className="text-xs font-mono uppercase tracking-wider text-[#C9F269] font-bold">
              Audio Revision Lesson
            </p>
            <p className="text-sm text-white/80">
              Listen clearly while swiping the Slide E-Book below
            </p>
          </div>
          <audio
            src={playbackUrl}
            controls
            controlsList="nodownload"
            onEnded={onEnded}
            className="w-full max-w-md"
          />
        </div>
      ) : (
        <video
          ref={videoRef}
          src={playbackUrl}
          controls
          controlsList="nodownload nofullscreen"
          disablePictureInPicture
          playsInline
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration > 0 && onProgress) {
              onProgress(Math.floor(v.currentTime), Math.round((v.currentTime / v.duration) * 100));
            }
          }}
          onEnded={onEnded}
          className="h-full w-full object-contain"
        />
      )}

      {/* Faint Repeating Tiled Watermark Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 place-items-center opacity-[0.14]"
      >
        {Array.from({ length: 9 }).map((_, idx) => (
          <span
            key={idx}
            className="-rotate-12 font-mono text-[10px] sm:text-xs font-bold text-white whitespace-nowrap"
          >
            {watermarkLabel}
          </span>
        ))}
      </div>

      {/* Moving Primary Dynamic Watermark */}
      <div
        ref={watermarkRef}
        style={{
          top: `${pos.top}%`,
          left: `${pos.left}%`,
          transform: `rotate(${pos.rotate}deg)`,
        }}
        className="pointer-events-none absolute z-20 rounded-md bg-black/45 px-2.5 py-1 font-mono text-xs font-bold text-gold/90 transition-all duration-700"
      >
        {watermarkLabel}
      </div>

      {/* Custom Fullscreen Button (keeps watermark visible in fullscreen) */}
      <button
        type="button"
        onClick={toggleFullscreen}
        aria-label="Toggle custom fullscreen"
        className="absolute top-3 right-3 z-30 rounded-lg bg-black/65 p-2 text-white hover:bg-black/85 cursor-pointer"
      >
        {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
      </button>

      {tampered && (
        <div className="absolute inset-0 z-40 bg-forest/95 flex flex-col items-center justify-center p-6 text-center text-cream space-y-3">
          <ShieldAlert className="h-10 w-10 text-gold" />
          <p className="font-serif text-xl">Playback Paused (Security Check)</p>
          <p className="text-xs text-sage max-w-sm">
            <AlertTriangle className="inline h-3.5 w-3.5 mr-1 text-gold" />
            Watermark tampering was detected and logged. Reload the page to resume playback.
          </p>
        </div>
      )}
    </div>
  );
}
