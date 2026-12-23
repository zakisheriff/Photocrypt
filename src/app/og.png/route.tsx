import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const dynamic = "force-static";

/** The picture shown when someone shares a link to the site. */
export function GET() {
  const logo = readFileSync(join(process.cwd(), "public/logo.png")).toString("base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          color: "#0d0d0d",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${logo}`} width={260} height={260} alt="" />
        <div style={{ marginTop: 24, fontSize: 84, letterSpacing: -3 }}>Photocrypt</div>
        <div style={{ marginTop: 12, fontSize: 38, color: "#5d5d5d" }}>
          Lock faces and photos behind a password
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
