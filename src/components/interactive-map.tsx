"use client";

import { useEffect, useRef, useState } from "react";
import {
  AttributionControl,
  Map as MapLibre,
  NavigationControl,
  Popup,
  ScaleControl,
  type FilterSpecification,
  type GeoJSONSource,
  type Map as MapLibreMap,
} from "maplibre-gl";
import type { FeatureCollection, Point } from "geojson";
import { destinations, type Destination } from "@/lib/sagara-data";
import { baliMapBounds } from "@/lib/bali-map";

type MapFeature = {
  name: string;
  region: string;
  category: string;
  pressure: number;
  potential: number;
  tourismIndex: number;
  capacity: string;
  tone: string;
};

function getTone(destination: Destination, layer: string) {
  if (layer === "Sebaran wisata" || layer === "Kepadatan wisata") {
    return destination.tourismIndex > 75
      ? "critical"
      : destination.tourismIndex > 50
        ? "high"
        : destination.tourismIndex > 25
          ? "medium"
          : "low";
  }
  if (layer === "Tekanan lingkungan") {
    return destination.pressure > 75
      ? "critical"
      : destination.pressure > 50
        ? "high"
        : destination.pressure > 25
          ? "medium"
          : "low";
  }
  if (layer === "Daya dukung") {
    return destination.capacity === "Rendah" ? "critical" : destination.capacity === "Sedang" ? "medium" : "low";
  }
  if (layer === "Pendanaan PWA") {
    return "unavailable";
  }
  if (layer === "Prioritas konservasi") {
    return destination.pressure > 60 && destination.potential > 65
      ? "critical"
      : destination.pressure > 50 && destination.potential > 60
        ? "high"
        : destination.potential > 70
          ? "low"
          : "medium";
  }
  return destination.potential > 74
    ? "low"
    : destination.potential > 50
      ? "medium"
      : "high";
}

function toFeatureCollection(
  layer: string,
): FeatureCollection<Point, MapFeature> {
  return {
    type: "FeatureCollection",
    features: destinations.map((destination) => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [destination.lon, destination.lat],
      },
      properties: {
        name: destination.name,
        region: destination.region,
        category: destination.category,
        pressure: destination.pressure,
        potential: destination.potential,
        tourismIndex: destination.tourismIndex,
        capacity: destination.capacity,
        tone: getTone(destination, layer),
      },
    })),
  };
}

export function InteractiveMap({
  selected,
  onSelect,
  layer,
  region,
  category,
}: {
  selected: string;
  onSelect: (name: string) => void;
  layer: string;
  region: string;
  category: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const onSelectRef = useRef(onSelect);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState("");

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new MapLibre({
      container: containerRef.current,
      center: [115.07, -8.45],
      zoom: 8.15,
      minZoom: 7,
      maxZoom: 14,
      style: {
        version: 8,
        sources: {
          "bali-districts": {
            type: "geojson",
            data: "/maps/bali-districts.geojson",
            attribution: "Batas indikatif © Badan Informasi Geospasial (BIG)",
          },
        },
        layers: [
          {
            id: "water",
            type: "background",
            paint: { "background-color": "#e8eef2" },
          },
          {
            id: "district-fill",
            type: "fill",
            source: "bali-districts",
            paint: {
              "fill-color": [
                "match",
                ["get", "WADMKK"],
                "Badung", "#ead6d1",
                "Bangli", "#e9e1cb",
                "Buleleng", "#d8e4e9",
                "Gianyar", "#e2dce9",
                "Jembrana", "#e2e4d8",
                "Karangasem", "#eadbc9",
                "Klungkung", "#e8d8dd",
                "Kota Denpasar", "#e8d4c7",
                "Tabanan", "#dce5e2",
                "#e3e0e8",
              ],
              "fill-opacity": 0.94,
            },
          },
          {
            id: "district-lines",
            type: "line",
            source: "bali-districts",
            paint: {
              "line-color": "#8d8197",
              "line-width": ["interpolate", ["linear"], ["zoom"], 7, 0.8, 12, 1.4],
              "line-opacity": 0.82,
            },
          },
        ],
      },
      attributionControl: false,
    });
    mapRef.current = map;
    map.addControl(new NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new AttributionControl({ compact: true }), "bottom-right");
    map.addControl(new ScaleControl({ maxWidth: 100, unit: "metric" }), "bottom-left");

    map.on("load", () => {
      map.addSource("destinations", {
        type: "geojson",
        data: toFeatureCollection("Tekanan lingkungan"),
      });
      map.addLayer({
        id: "destination-points",
        type: "circle",
        source: "destinations",
        paint: {
          "circle-color": [
            "match",
            ["get", "tone"],
            "critical", "#754f70",
            "high", "#bd6858",
            "medium", "#d0a457",
            "low", "#4f8c86",
            "unavailable", "#849087",
            "#536e8e",
          ],
          "circle-radius": 6,
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 2,
          "circle-opacity": 0.94,
        },
      });
      map.on("click", "destination-points", (event) => {
        const feature = event.features?.[0];
        const name = feature?.properties?.name as string | undefined;
        if (!name) return;
        onSelectRef.current(name);
        const content = document.createElement("div");
        content.className = "map-popup-content";
        const title = document.createElement("strong");
        title.textContent = name;
        const note = document.createElement("span");
        note.textContent = "Titik destinasi demonstrasi · indikator simulasi";
        content.append(title, note);
        new Popup({ closeButton: true, offset: 10 })
          .setLngLat(event.lngLat)
          .setDOMContent(content)
          .addTo(map);
      });
      map.on("mouseenter", "destination-points", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "destination-points", () => {
        map.getCanvas().style.cursor = "";
      });
      map.on("click", "district-fill", (event) => {
        if (
          map.queryRenderedFeatures(event.point, {
            layers: ["destination-points"],
          }).length
        ) {
          return;
        }
        const district = event.features?.[0]?.properties?.WADMKK;
        if (typeof district !== "string") return;
        const destination = destinations.find(
          (item) => item.district === district,
        );
        if (destination) onSelectRef.current(destination.name);
      });
      map.on("mouseenter", "district-fill", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "district-fill", () => {
        map.getCanvas().style.cursor = "";
      });
      map.fitBounds(
        [
          [baliMapBounds.west, baliMapBounds.south],
          [baliMapBounds.east, baliMapBounds.north],
        ],
        { padding: 28, maxZoom: 10, duration: 0 },
      );
      setMapReady(true);
    });

    map.on("error", (event) => {
      if (event.error?.message) {
        setMapError("Peta wilayah lokal gagal dimuat. Muat ulang halaman untuk mencoba kembali.");
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const source = map?.getSource("destinations") as GeoJSONSource | undefined;
    if (!mapReady || !map || !source) return;
    source.setData(toFeatureCollection(layer));
    const filters: FilterSpecification[] = [];
    if (region !== "Semua wilayah") {
      filters.push(["==", ["get", "region"], region]);
    }
    if (category !== "Semua kategori") {
      filters.push(["==", ["get", "category"], category]);
    }
    map.setFilter(
      "destination-points",
      filters.length ? (["all", ...filters] as FilterSpecification) : null,
    );
    map.setPaintProperty("destination-points", "circle-radius", [
      "case",
      ["==", ["get", "name"], selected],
      9,
      6,
    ]);
  }, [category, layer, mapReady, region, selected]);

  return (
    <div className="interactive-map-frame">
      {mapError && <div className="map-load-error" role="status">{mapError}</div>}
      <div ref={containerRef} className="interactive-map-canvas" aria-label="Peta interaktif destinasi Bali" />
    </div>
  );
}
