import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "InstantKA — Visual Current Affairs & GK",
    short_name: "InstantKA",
    description:
      "Master SSC & Railway Current Affairs and GK visually with bilingual quizzes, 5-box Leitner flashcards, and full mock tests.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5EFE4",
    theme_color: "#123829",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
