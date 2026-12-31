import { destinations, type Destination } from "@/lib/sagara-data";
import { baliMapView, projectBaliCoordinate } from "@/lib/bali-map";

type MapTone = "critical" | "high" | "medium" | "low" | "unavailable";

function getTone(destination: Destination, layer: string): MapTone {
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
    return destination.capacity === "Rendah"
      ? "critical"
      : destination.capacity === "Sedang"
        ? "medium"
        : "low";
  }
  if (layer === "Pendanaan PWA") return "unavailable";
  if (layer === "Prioritas konservasi") {
    return destination.pressure > 75 && destination.potential > 65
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
  const visibleDestinations = destinations.filter(
    (destination) =>
      (region === "Semua wilayah" || destination.region === region) &&
      (category === "Semua kategori" || destination.category === category),
  );

  return (
    <div className="interactive-map-frame">
      <div
        className="interactive-map-canvas"
        role="group"
        aria-label={`Peta indikatif destinasi Bali, lapisan ${layer}`}
      >
        {visibleDestinations.map((destination) => {
          const point = projectBaliCoordinate(destination.lon, destination.lat);
          const tone = getTone(destination, layer);
          const isSelected = selected === destination.name;

          return (
            <button
              key={destination.name}
              type="button"
              className={`spatial-map-pin spatial-pin-${tone}${isSelected ? " is-selected" : ""}`}
              style={{
                left: `${(point.x / baliMapView.width) * 100}%`,
                top: `${(point.y / baliMapView.height) * 100}%`,
              }}
              aria-label={`Pilih ${destination.name}, ${destination.district}, untuk melihat detail ${layer}`}
              aria-pressed={isSelected}
              onClick={() => onSelect(destination.name)}
            >
              <span aria-hidden="true" />
              {isSelected && (
                <span className="spatial-map-pin-label">{destination.name}</span>
              )}
            </button>
          );
        })}
        {visibleDestinations.length === 0 && (
          <p className="spatial-map-empty" role="status">
            Tidak ada destinasi untuk filter ini.
          </p>
        )}
        <span className="spatial-map-attribution">
          Batas indikatif © BIG · skor destinasi simulasi
        </span>
      </div>
    </div>
  );
}
