import type { MetadataRoute } from "next";

// Install on your phone (owner, 4 Dec 2026): add Best in Class to the home screen; it opens full screen with the arch icon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Best in Class",
    short_name: "Best in Class",
    description: "A civil medium: a free living library and thinking studio.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#F8F7F4",
    theme_color: "#F8F7F4",
    categories: ["education", "books"],
    icons: [
      { src: "/brand/favicon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/apple-touch-icon-180.png", sizes: "180x180", type: "image/png", purpose: "any" },
      { src: "/brand/favicon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
