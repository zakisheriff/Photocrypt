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
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${logo}`} width={440} height={440} alt="" />
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
