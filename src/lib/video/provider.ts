import crypto from "node:crypto";

export interface SignedPlaybackResult {
  provider: "bunny" | "youtube" | "vimeo" | "gdrive" | "direct" | "demo";
  playbackUrl: string;
  expiresAt: number;
}

export interface VideoProvider {
  getSignedPlaybackUrl(videoId: string, ttlSeconds?: number): SignedPlaybackResult;
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

export function extractVimeoId(input: string): string | null {
  const m = input.trim().match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m?.[1] || null;
}

export function extractGoogleDriveId(input: string): string | null {
  const m = input.trim().match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  return m?.[1] || null;
}

/**
 * Multi-Source Media Provider:
 * Supports YouTube links, Vimeo links, Google Drive links, Direct MP4/WebM/MP3 URLs
 * (including Supabase Storage uploads), and Bunny Stream signed HLS tokens.
 */
class MultiSourceVideoProvider implements VideoProvider {
  getSignedPlaybackUrl(videoId: string, ttlSeconds = 1800): SignedPlaybackResult {
    const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
    const raw = (videoId || "").trim();

    // 1. YouTube Link
    const ytId = extractYouTubeId(raw);
    if (ytId) {
      return {
        provider: "youtube",
        playbackUrl: `https://www.youtube-nocookie.com/embed/${ytId}?rel=0&modestbranding=1`,
        expiresAt,
      };
    }

    // 2. Vimeo Link
    const vimeoId = extractVimeoId(raw);
    if (vimeoId) {
      return {
        provider: "vimeo",
        playbackUrl: `https://player.vimeo.com/video/${vimeoId}`,
        expiresAt,
      };
    }

    // 3. Google Drive Link
    const driveId = extractGoogleDriveId(raw);
    if (driveId) {
      return {
        provider: "gdrive",
        playbackUrl: `https://drive.google.com/file/d/${driveId}/preview`,
        expiresAt,
      };
    }

    // 4. Direct HTTPS Media URL (Supabase Storage MP4 / WebM / MP3 or CDN)
    if (raw.startsWith("https://") || raw.startsWith("http://")) {
      return {
        provider: "direct",
        playbackUrl: raw,
        expiresAt,
      };
    }

    // 5. Bunny Stream Token Authentication
    const libraryId = process.env.BUNNY_STREAM_LIBRARY_ID;
    const tokenKey = process.env.BUNNY_STREAM_TOKEN_KEY;
    const cdnHost = process.env.BUNNY_STREAM_CDN_HOSTNAME;

    if (!libraryId || !tokenKey || !cdnHost || !raw || raw.startsWith("demo-") || raw === "bunny-video-id") {
      return {
        provider: "demo",
        playbackUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        expiresAt,
      };
    }

    const path = `/${raw}/playlist.m3u8`;
    const hashable = `${tokenKey}${path}${expiresAt}`;
    const token = crypto
      .createHash("sha256")
      .update(hashable)
      .digest("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    return {
      provider: "bunny",
      playbackUrl: `https://${cdnHost}${path}?token=${token}&expires=${expiresAt}`,
      expiresAt,
    };
  }
}

export function getVideoProvider(): VideoProvider {
  return new MultiSourceVideoProvider();
}
