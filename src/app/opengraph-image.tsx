import { ImageResponse } from "next/og";

import { portfolio } from "@/data/portfolio";

export const alt = `${portfolio.personal.name} — ${portfolio.personal.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GOLD = "#E7ECEB";
const GOLD_BRIGHT = "#E7ECEB";
const MAROON = "#103D32";
const MAROON_DEEP = "#092F27";

export default function Image() {
  const { personal } = portfolio;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: GOLD,
          padding: "16px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: MAROON,
            borderRadius: "28px",
            padding: "48px 60px",
            overflow: "hidden",
          }}
        >
          {/* concentric orbit rings */}
          <div
            style={{
              position: "absolute",
              right: "-160px",
              top: "-150px",
              width: "640px",
              height: "640px",
              borderRadius: "999px",
              border: "2px solid rgba(231, 236, 235,0.22)",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: "-40px",
              top: "-30px",
              width: "410px",
              height: "410px",
              borderRadius: "999px",
              border: "3px solid rgba(231, 236, 235,0.32)",
              display: "flex",
            }}
          />

          {/* top bar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div
              style={{
                display: "flex",
                fontSize: 30,
                fontWeight: 900,
                letterSpacing: -1,
                color: GOLD_BRIGHT,
              }}
            >
              AARYA.P
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 18,
                letterSpacing: 5,
                color: GOLD,
                opacity: 0.7,
              }}
            >
              PORTFOLIO · 2026
            </div>
          </div>

          {/* name + emblem */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 20,
                  letterSpacing: 7,
                  color: GOLD,
                  opacity: 0.85,
                }}
              >
                {personal.title.toUpperCase()}
              </div>
              <div
                style={{
                  display: "flex",
                  marginTop: 18,
                  fontSize: 158,
                  fontWeight: 900,
                  color: GOLD_BRIGHT,
                  lineHeight: 0.86,
                  letterSpacing: -6,
                }}
              >
                AARYA
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 158,
                  fontWeight: 900,
                  color: GOLD_BRIGHT,
                  lineHeight: 0.86,
                  letterSpacing: -6,
                }}
              >
                PATEL
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: 280,
                height: 280,
                borderRadius: "999px",
                border: "3px solid " + GOLD,
                background: MAROON_DEEP,
                marginRight: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 82,
                  fontWeight: 900,
                  color: GOLD_BRIGHT,
                  letterSpacing: -4,
                  lineHeight: 1,
                }}
              >
                AI/ML
              </div>
              <div
                style={{
                  display: "flex",
                  marginTop: 10,
                  fontSize: 16,
                  letterSpacing: 6,
                  color: GOLD,
                }}
              >
                ENGINEER
              </div>
            </div>
          </div>

          {/* footer line */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 20,
              color: GOLD,
              opacity: 0.9,
            }}
          >
            <div style={{ display: "flex" }}>{personal.email}</div>
            <div style={{ display: "flex" }}>github.com/{personal.githubHandle}</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
