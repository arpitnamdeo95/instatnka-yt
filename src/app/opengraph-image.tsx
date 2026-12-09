import { ImageResponse } from "next/og";

export const alt = "InstantKA — 2026 Current Affairs Year-End Course";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #0D1333 0%, #141B5E 52%, #2563EB 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Brand & Badge Row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "10px 22px",
                borderRadius: "18px",
                background: "rgba(255,255,255,0.12)",
                border: "1.5px solid rgba(255,255,255,0.22)",
                fontSize: "30px",
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
            >
              <span>instant</span>
              <span
                style={{
                  marginLeft: "8px",
                  padding: "2px 10px",
                  borderRadius: "10px",
                  background: "#FACC15",
                  color: "#141B5E",
                  fontWeight: 900,
                }}
              >
                KA
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 22px",
              borderRadius: "999px",
              background: "#C9F269",
              color: "#141B5E",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            2026 YEAR-END EDITION
          </div>
        </div>

        {/* Main Editorial Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Master All of 2026 Current Affairs in 15–20 Min Lessons
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "rgba(255,255,255,0.82)",
              lineHeight: 1.4,
            }}
          >
            Crisp HD Video Sprints • Swipeable Mobile Slide E-Books • Daily 5-MCQ Drills • Exam-Eve Cram Sheet
          </div>
        </div>

        {/* Bottom Exam Tags & Domain */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: "12px" }}>
            {["UPSC", "SSC CGL", "Banking & RBI", "State PSC", "Defence"].map((exam) => (
              <div
                key={exam}
                style={{
                  padding: "8px 18px",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  fontSize: "18px",
                  fontWeight: 700,
                  color: "#E2E8F0",
                }}
              >
                {exam}
              </div>
            ))}
          </div>

          <div
            style={{
              fontSize: "24px",
              fontWeight: 800,
              color: "#C9F269",
              letterSpacing: "0.02em",
            }}
          >
            instantka.com
          </div>
        </div>
      </div>
    ),
    size
  );
}
