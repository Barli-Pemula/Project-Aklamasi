export const baliMapView = {
  width: 820,
  height: 500,
  margin: 36,
} as const;

export const baliMapBounds = {
  west: 114.431556,
  south: -8.849993,
  east: 115.712371,
  north: -8.061452,
} as const;

const scale = Math.min(
  (baliMapView.width - baliMapView.margin * 2) /
    (baliMapBounds.east - baliMapBounds.west),
  (baliMapView.height - baliMapView.margin * 2) /
    (baliMapBounds.north - baliMapBounds.south),
);
const offsetX =
  (baliMapView.width -
    (baliMapBounds.east - baliMapBounds.west) * scale) /
  2;
const offsetY =
  (baliMapView.height -
    (baliMapBounds.north - baliMapBounds.south) * scale) /
  2;

export function projectBaliCoordinate(longitude: number, latitude: number) {
  return {
    x: offsetX + (longitude - baliMapBounds.west) * scale,
    y: offsetY + (baliMapBounds.north - latitude) * scale,
  };
}
