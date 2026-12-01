import { setWorkerUrl } from "maplibre-gl";

// Next.js bundles MapLibre into its own chunks, so MapLibre cannot find its
// worker next to its module. A static `new URL` makes Next emit the worker.
setWorkerUrl(
  new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href,
);
