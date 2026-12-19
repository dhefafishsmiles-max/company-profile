import { ImageResponse } from "next/og";

export const alt = "YoungYummi — Satu Rumah, Banyak Rasa (Dhedimsum Halal Bandung)";
export const size = {
  width: 1200,
  height: 630,
};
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
          backgroundColor: "#FFF8EF",
          color: "#4A1D09",
          padding: "56px 68px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top brand badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "20px",
                height: "20px",
                borderRadius: "9999px",
                backgroundColor: "#DD303B",
              }}
            />
            <span
              style={{
                fontSize: "34px",
                fontWeight: 800,
                letterSpacing: "-0.02em",
                color: "#4A1D09",
              }}
            >
              YoungYummi
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              backgroundColor: "#ECFDF3",
              border: "2px solid #86EFAC",
              color: "#15803D",
              borderRadius: "9999px",
              padding: "10px 22px",
              fontSize: "22px",
              fontWeight: 800,
            }}
          >
            <span>Halal Certified · Dhedimsum</span>
          </div>
        </div>

        {/* Main headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "960px",
          }}
        >
          <div
            style={{
              fontSize: "26px",
              fontWeight: 700,
              color: "#DD303B",
            }}
          >
            Dhedimsum oleh YoungYummi
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "76px",
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
            }}
          >
            <span>Satu rumah,</span>
            <span style={{ color: "#DD303B" }}>banyak rasa.</span>
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#6E4530",
              marginTop: "6px",
            }}
          >
            Dimsum Kukus · Goreng Keju Lumer · Kuah Keju Creamy — mulai Rp15.000/porsi.
          </div>
        </div>

        {/* Footer info strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #F2D8BF",
            paddingTop: "24px",
            fontSize: "22px",
            fontWeight: 700,
            color: "#552711",
          }}
        >
          <span>Bojongsoang, Kabupaten Bandung</span>
          <span
            style={{
              backgroundColor: "#DD303B",
              color: "#FFFFFF",
              borderRadius: "9999px",
              padding: "10px 26px",
              fontSize: "22px",
              fontWeight: 800,
            }}
          >
            Pre-order minimal H-1
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
