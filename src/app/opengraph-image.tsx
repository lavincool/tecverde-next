import { ImageResponse } from "next/og";

import { brandColors, LeafMark } from "@/components/brand/leaf-mark";
import { common, seo } from "@/messages/es-MX";

export const alt = seo.imageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const styles = {
  root: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
    padding: "72px",
    background: `linear-gradient(135deg, ${brandColors.dark} 45%, ${brandColors.accent})`,
    color: "#f5f5f5",
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: 24,
  },
  badge: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 88,
    height: 88,
    borderRadius: 24,
    background: brandColors.accent,
  },
  brandName: {
    display: "flex",
    fontSize: 44,
    fontWeight: 700,
  },
  middle: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  title: {
    display: "flex",
    fontSize: 96,
    fontWeight: 700,
    letterSpacing: -3,
    lineHeight: 1.05,
  },
  description: {
    display: "flex",
    fontSize: 36,
    opacity: 0.85,
  },
  footer: {
    display: "flex",
    fontSize: 30,
    opacity: 0.7,
  },
} as const;

export default function Image() {
  return new ImageResponse(
    <div style={styles.root}>
      <div style={styles.brandRow}>
        <div style={styles.badge}>
          <LeafMark color={brandColors.foreground} size={52} />
        </div>
        <div style={styles.brandName}>{common.appName}</div>
      </div>
      <div style={styles.middle}>
        <div style={styles.title}>{common.home.title}</div>
        <div style={styles.description}>{seo.description}</div>
      </div>
      <div style={styles.footer}>{common.campus}</div>
    </div>,
    size,
  );
}
