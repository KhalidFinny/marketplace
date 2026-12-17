type Coordinates = { lat: number; lon: number };

const LOCATION_COORDINATES: Record<string, Coordinates> = {
  "Palo Alto, CA": { lat: 37.4419, lon: -122.143 },
  "Menlo Park, CA": { lat: 37.453, lon: -122.1817 },
  "Mountain View, CA": { lat: 37.3861, lon: -122.0839 },
  "Redwood City, CA": { lat: 37.4852, lon: -122.2364 },
};

export function buildOsmEmbedUrl(location: string): string | null {
  const coordinates = LOCATION_COORDINATES[location.trim()];
  if (!coordinates) return null;

  const latitudeDelta = 0.012;
  const longitudeDelta = 0.02;
  const west = (coordinates.lon - longitudeDelta).toFixed(4);
  const south = (coordinates.lat - latitudeDelta).toFixed(4);
  const east = (coordinates.lon + longitudeDelta).toFixed(4);
  const north = (coordinates.lat + latitudeDelta).toFixed(4);

  return `https://www.openstreetmap.org/export/embed.html?bbox=${west}%2C${south}%2C${east}%2C${north}&layer=mapnik&marker=${coordinates.lat.toFixed(4)}%2C${coordinates.lon.toFixed(4)}`;
}
