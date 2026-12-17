/**
 * Cleans and normalizes Micro-Pack narration scripts for natural Indian English
 * speech synthesis (both Neural MP3 generation and browser Web Speech fallback).
 */
export function cleanNarrationText(raw: string): string {
  if (!raw) return "";
  return raw
    // Remove markdown bold/italic markers
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    // Convert year ranges like 1856–1928 or 1856-1928 into "1856 to 1928"
    .replace(/(\b\d{4})\s*[–—-]\s*(\d{2,4}\b)/g, "$1 to $2")
    // Convert rupee amounts like ₹99 into "99 rupees"
    .replace(/₹\s*(\d+(?:,\d+)*)/g, "$1 rupees")
    // Expand common exam abbreviations so TTS pronounces them cleanly
    .replace(/\bArt\.\s*(\d+)/gi, "Article $1")
    .replace(/\bSec\.\s*(\d+)/gi, "Section $1")
    .replace(/\bPSC\b/g, "P S C")
    .replace(/\bLDC\b/g, "L D C")
    .replace(/\bUPSC\b/g, "U P S C")
    .replace(/\bSSC\b/g, "S S C")
    .replace(/\bRBI\b/g, "R B I")
    .replace(/\bISRO\b/g, "Isro")
    .replace(/\bSNDP\b/g, "S N D P")
    // Replace bullet/middle dots with brief sentence pauses
    .replace(/[·•]/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}
