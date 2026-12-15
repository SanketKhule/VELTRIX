import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = "VELTRIX — Engineering the Extraordinary.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const markSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="p" x1="9" y1="8" x2="33" y2="54" gradientUnits="userSpaceOnUse"><stop stop-color="#efffc5"/><stop offset=".42" stop-color="#d7fa82"/><stop offset="1" stop-color="#8faf42"/></linearGradient><linearGradient id="m" x1="31" y1="8" x2="51" y2="55" gradientUnits="userSpaceOnUse"><stop stop-color="#fff"/><stop offset=".22" stop-color="#89958f"/><stop offset=".48" stop-color="#eef2ef"/><stop offset=".76" stop-color="#66716c"/><stop offset="1" stop-color="#cbd3cf"/></linearGradient></defs><rect width="64" height="64" rx="17" fill="#101412"/><rect x=".75" y=".75" width="62.5" height="62.5" rx="16.25" fill="none" stroke="#f4f3eb" stroke-opacity=".2" stroke-width="1.5"/><path d="M7 9h14l11.2 28.2L25.2 55Z" fill="url(#p)"/><path d="M43 9h14L37.2 55h-12l7-17.8Z" fill="url(#m)"/><path d="M27 9h14l-7.7 20-5.5-12Z" fill="#29352d" stroke="#d7fa82" stroke-width=".6"/></svg>`;
const markSrc = `data:image/svg+xml;utf8,${encodeURIComponent(markSvg)}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          background: "#101412",
          padding: "60px 72px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -240,
            right: -120,
            width: 680,
            height: 680,
            borderRadius: 999,
            background:
              "radial-gradient(circle, rgba(215,250,130,0.22), rgba(215,250,130,0) 68%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -280,
            left: -140,
            width: 640,
            height: 640,
            borderRadius: 999,
            background:
              "radial-gradient(circle, rgba(155,168,159,0.18), rgba(155,168,159,0) 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(115deg, rgba(244,243,235,0.04) 0%, transparent 38%, rgba(215,250,130,0.05) 100%)",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {/* ImageResponse renders data-URI SVG assets directly. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={markSrc} width={64} height={64} alt="" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 22, color: "#f4f3eb" }}>
                {siteConfig.brand}
              </span>
              <span
                style={{
                  marginTop: 5,
                  fontSize: 11,
                  letterSpacing: "4px",
                  color: "#9ba89f",
                }}
              >
                VELTRIX TECHNOLOGIES
              </span>
            </div>
          </div>
          <span
            style={{
              fontSize: 13,
              letterSpacing: "3px",
              color: "#9ba89f",
            }}
          >
            INDIA — WORLDWIDE
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span
            style={{
              fontSize: 94,
              lineHeight: 0.98,
              letterSpacing: "-6px",
              color: "#f4f3eb",
            }}
          >
            Engineering the
          </span>
          <span
            style={{
              display: "flex",
              fontSize: 94,
              lineHeight: 1.04,
              letterSpacing: "-6px",
              color: "#d7fa82",
            }}
          >
            Extraordinary.
          </span>
          <span
            style={{
              marginTop: 18,
              fontSize: 21,
              letterSpacing: "0.5px",
              color: "#9ba89f",
            }}
          >
            {siteConfig.description}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(244,243,235,0.14)",
            paddingTop: 24,
          }}
        >
          <span style={{ fontSize: 16, color: "#9ba89f" }}>
            Digital products · intelligent platforms · global delivery
          </span>
          <span
            style={{
              fontSize: 12,
              letterSpacing: "3px",
              color: "#d7fa82",
            }}
          >
            DESIGN × ENGINEERING
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
