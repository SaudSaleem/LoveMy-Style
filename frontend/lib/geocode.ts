export async function geocode(query: string) {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
    query
  )}.json?limit=5&language=en-GB&access_token=${token}`;

  const res = await fetch(url);
  return res.json();
}

export interface MapboxFeature {
  id: string
  place_name: string
  text: string
  center: [number, number]
  place_type: string[]
  context?: Array<{
    id: string
    text: string
  }>
}

export interface MapboxResponse {
  features: MapboxFeature[]
}

