import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SAGARA - Pariwisata Bali",
    short_name: "SAGARA",
    description: "Eksplorasi destinasi, komunitas, dan pembelian tiket wisata Bali.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f6f0",
    theme_color: "#214a3b",
    icons: [
      { src: "/favicon.ico", sizes: "any", type: "image/x-icon" },
    ],
  };
}
