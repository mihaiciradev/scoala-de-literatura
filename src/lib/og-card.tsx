import { ImageResponse } from "next/og";
import { SITE_NAME } from "./site";

export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Imaginea care apare când un link este distribuit (Facebook, WhatsApp, X etc.).
 * Cu fotografie: fotografia pe fundal, cu titlul peste ea. Fără: un card în culorile revistei.
 */
export function ogCard({
  title,
  kicker,
  byline,
  background,
}: {
  title: string;
  kicker?: string | null;
  byline?: string | null;
  background?: string | null;
}) {
  const size = title.length > 90 ? 52 : title.length > 55 ? 62 : 74;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#8b1e2d",
          color: "#fbf8f3",
        }}
      >
        {background ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={background}
            alt=""
            width={OG_SIZE.width}
            height={OG_SIZE.height}
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            backgroundImage: background
              ? "linear-gradient(180deg, rgba(20,12,10,0.2) 0%, rgba(20,12,10,0.55) 45%, rgba(20,12,10,0.9) 100%)"
              : "linear-gradient(135deg, #8b1e2d 0%, #5c1420 100%)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            width: "100%",
            height: "100%",
            padding: "64px 72px",
          }}
        >
          {kicker ? (
            <div style={{ display: "flex", fontSize: 28, letterSpacing: 4, textTransform: "uppercase", opacity: 0.85 }}>
              {kicker}
            </div>
          ) : null}
          <div style={{ display: "flex", marginTop: 16, fontSize: size, fontWeight: 700, lineHeight: 1.1 }}>
            {title}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 36, fontSize: 30, opacity: 0.9 }}>
            <span>{byline ?? ""}</span>
            <span>{SITE_NAME}</span>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
