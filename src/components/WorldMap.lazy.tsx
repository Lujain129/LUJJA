import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import { Map as MapLibreMap, type GeoJSONSource } from "maplibre-gl";
import type { FeatureCollection } from "geojson";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Landmark } from "@/lib/types";

maplibregl.setWorkerUrl(workerUrl);

export default function WorldMap({ landmarks, selectedId, onSelect, compact = false }: { landmarks: Landmark[]; selectedId?: string | undefined; onSelect: (id: string) => void; compact?: boolean | undefined }) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  const dataRef = useRef(landmarks);
  dataRef.current = landmarks;

  useEffect(() => {
    if (!container.current) return;
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue("--accent").trim();
    const primary = styles.getPropertyValue("--primary").trim();
    const ivory = styles.getPropertyValue("--primary-foreground").trim();
    const map = new maplibregl.Map({
      container: container.current, style: "https://tiles.openfreemap.org/styles/positron",
      center: [25, 25], zoom: compact ? 1.15 : 1.35, minZoom: 1, maxZoom: 18,
      attributionControl: { compact: true }, cooperativeGestures: !compact,
    });
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), "top-right");
    map.addControl(new maplibregl.ScaleControl({ maxWidth: 90 }), "bottom-left");
    mapRef.current = map;
    map.on("load", () => {
      map.addSource("landmarks", { type: "geojson", data: features(dataRef.current), cluster: true, clusterMaxZoom: 11, clusterRadius: 42 });
      map.addLayer({ id: "clusters", type: "circle", source: "landmarks", filter: ["has", "point_count"], paint: { "circle-color": accent, "circle-radius": ["step", ["get", "point_count"], 18, 5, 22, 12, 27], "circle-stroke-width": 2, "circle-stroke-color": ivory } });
      map.addLayer({ id: "cluster-count", type: "symbol", source: "landmarks", filter: ["has", "point_count"], layout: { "text-field": "{point_count_abbreviated}", "text-font": ["Noto Sans Regular"], "text-size": 11 }, paint: { "text-color": ivory } });
      map.addLayer({ id: "points", type: "circle", source: "landmarks", filter: ["!", ["has", "point_count"]], paint: { "circle-color": primary, "circle-radius": 7, "circle-stroke-width": 3, "circle-stroke-color": ivory } });
      map.on("click", "points", (event) => {
        const id = event.features?.[0]?.properties?.["id"];
        if (typeof id === "string") selectRef.current(id);
      });
      map.on("click", "clusters", async (event) => {
        const feature = event.features?.[0];
        const clusterId = feature?.properties?.["cluster_id"];
        if (clusterId === undefined || !feature || feature.geometry.type !== "Point") return;
        const source = map.getSource("landmarks") as GeoJSONSource;
        const zoom = await source.getClusterExpansionZoom(clusterId);
        map.easeTo({ center: feature.geometry.coordinates as [number, number], zoom });
      });
      for (const layer of ["points", "clusters"]) {
        map.on("mouseenter", layer, () => { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", layer, () => { map.getCanvas().style.cursor = ""; });
      }
    });
    return () => { map.remove(); mapRef.current = null; };
  }, [compact]);

  useEffect(() => {
    const source = mapRef.current?.getSource("landmarks") as GeoJSONSource | undefined;
    if (source) source.setData(features(landmarks));
  }, [landmarks]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const landmark = landmarks.find((item) => item.id === selectedId);
    if (!landmark) return;
    map.easeTo({ center: [landmark.longitude, landmark.latitude], zoom: Math.max(map.getZoom(), 5), duration: 650 });
    if (map.getLayer("points")) map.setPaintProperty("points", "circle-radius", ["case", ["==", ["get", "id"], selectedId], 11, 7]);
  }, [selectedId, landmarks]);

  return <div ref={container} className={compact ? "h-full min-h-80 w-full" : "h-full min-h-[26rem] w-full"} role="region" aria-label="Interactive landmark map" />;
}

function features(landmarks: Landmark[]): FeatureCollection {
  return { type: "FeatureCollection", features: landmarks.map((landmark) => ({ type: "Feature", properties: { id: landmark.id, slug: landmark.slug, name: landmark.name_en }, geometry: { type: "Point", coordinates: [landmark.longitude, landmark.latitude] } })) };
}
