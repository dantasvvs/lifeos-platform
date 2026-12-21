import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Tecnário", short_name: "Tecnário", description: "Gestão tecnológica pessoal e profissional.", start_url: "/dashboard", display: "standalone", background_color: "#0b0c0d", theme_color: "#0b0c0d", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
