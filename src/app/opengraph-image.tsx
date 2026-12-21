import { ImageResponse } from "next/og";

export const alt = "Tecnário — Gestão tecnológica pessoal e profissional";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0b0c0d", padding: 80, color: "#f3f4f3", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="56" height="56" viewBox="0 0 24 24">
            <path d="M13.5 4H5.2C4.54 4 4 4.54 4 5.2v13.6c0 .66.54 1.2 1.2 1.2h13.6c.66 0 1.2-.54 1.2-1.2V10.5" fill="none" stroke="#f3f4f3" strokeWidth="2" />
            <path d="M8 15.5h4.5" stroke="#f3f4f3" strokeWidth="2" opacity="0.55" />
            <rect x="16" y="3" width="5" height="5" rx="1.1" fill="#2fbf8a" />
          </svg>
          <span style={{ fontSize: 34, letterSpacing: 8, fontWeight: 700 }}>LIFE<span style={{ color: "#737975" }}>OS</span></span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1, maxWidth: 900 }}>Seus equipamentos, compras e garantias em um único lugar.</div>
          <div style={{ fontSize: 28, color: "#a6aba8", marginTop: 24 }}>Você não precisa entender de tecnologia para administrar sua tecnologia.</div>
        </div>
        <div style={{ display: "flex", gap: 28, fontSize: 22, color: "#2fbf8a", letterSpacing: 3 }}>
          <span>TECH CENTER</span><span>SMART BUY</span><span>TECH FIX</span><span>PROTECT</span><span>TECNÁRIO AI</span>
        </div>
      </div>
    ),
    size,
  );
}
