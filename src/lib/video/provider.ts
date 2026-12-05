import crypto from "node:crypto";

export interface SignedPlaybackResult {
  provider: "bunny" | "demo";
  playbackUrl: string;
  expiresAt: number;
}

export interface VideoProvider {
  getSignedPlaybackUrl(videoId: string, ttlSeconds?: number): SignedPlaybackResult;
}

/**
 * Bunny Stream Token Authentication Provider.
 * Pricing: $1/mo minimum, $0.01/GB storage, $0.01/GB CDN delivery, $0 transcoding.
 */
class BunnyStreamProvider implements VideoProvider {
  getSignedPlaybackUrl(videoId: string, ttlSeconds = 1800): SignedPlaybackResult {
    const libraryId = process.env.BUNNY_STREAM_LIBRARY_ID;
    const tokenKey = process.env.BUNNY_STREAM_TOKEN_KEY;
    const cdnHost = process.env.BUNNY_STREAM_CDN_HOSTNAME;
    const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;

    if (!libraryId || !tokenKey || !cdnHost || videoId.startsWith("demo-")) {
      return {
        provider: "demo",
        playbackUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        expiresAt,
      };
    }

    const path = `/${videoId}/playlist.m3u8`;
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
  return new BunnyStreamProvider();
}
