import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "YoungYummi — Satu Rumah, Banyak Rasa",
    short_name: "YoungYummi",
    description:
      "Dhedimsum oleh YoungYummi: Dimsum Kukus, Dimsum Goreng Keju Lumer, dan Dimsum Kuah Keju Creamy halal dengan pre-order minimal H-1 di Bojongsoang, Kabupaten Bandung.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF8EF",
    theme_color: "#DD303B",
    lang: "id",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
