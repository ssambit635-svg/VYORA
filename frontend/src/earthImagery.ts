export type EarthPoint = { lat: number; lon: number }
export type EarthArea = { north: number; south: number; east: number; west: number; center: EarthPoint }
export type GibsTile = { zoom: number; x: number; y: number }
export type TileOverlay = { left: number; top: number; width: number; height: number }

export const GIBS_LAYER = 'VIIRS_SNPP_CorrectedReflectance_TrueColor'
export const GIBS_TILE_GRID_SIZE = 3
const MAX_MERCATOR_LATITUDE = 85.0511

/** Select a NASA GIBS Web Mercator tile level around the clicked point / selected area. */
export function gibsTile(point: EarthPoint, area?: EarthArea | null): GibsTile {
  const span = area ? Math.max(area.north - area.south, area.east - area.west) : 4
  const zoom = Math.min(8, Math.max(3, Math.floor(Math.log2(180 / Math.max(.15, span)))))
  const size = 2 ** zoom
  const longitude = Math.max(-180, Math.min(180, point.lon))
  const latitude = Math.max(-MAX_MERCATOR_LATITUDE, Math.min(MAX_MERCATOR_LATITUDE, point.lat)) * Math.PI / 180
  const x = Math.min(size, Math.max(0, Math.floor(((longitude + 180) / 360) * size)))
  const y = Math.min(size - 1, Math.max(0, Math.floor((1 - Math.asinh(Math.tan(latitude)) / Math.PI) / 2 * size)))
  return { zoom, x, y }
}

/** Project a geographic point to normalized coordinates in a 3x3 tile mosaic centered near the point. */
export function gibsTilePosition(point: EarthPoint, tile: GibsTile): { x: number; y: number } {
  const tileCount = 2 ** tile.zoom
  const latitude = Math.max(-MAX_MERCATOR_LATITUDE, Math.min(MAX_MERCATOR_LATITUDE, point.lat)) * Math.PI / 180
  const worldX = ((Math.max(-180, Math.min(180, point.lon)) + 180) / 360) * tileCount
  const worldY = (1 - Math.asinh(Math.tan(latitude)) / Math.PI) / 2 * tileCount
  const startX = tile.x - 1
  const startY = tile.y - 1
  return {
    x: (worldX - startX) / GIBS_TILE_GRID_SIZE,
    y: (worldY - startY) / GIBS_TILE_GRID_SIZE,
  }
}

/** Convert square-area bounds to normalized 3x3 mosaic CSS geometry. */
export function gibsAreaOverlay(area: EarthArea, tile: GibsTile): TileOverlay {
  const northwest = gibsTilePosition({ lat: area.north, lon: area.west }, tile)
  const southeast = gibsTilePosition({ lat: area.south, lon: area.east }, tile)
  return {
    left: northwest.x,
    top: northwest.y,
    width: southeast.x - northwest.x,
    height: southeast.y - northwest.y,
  }
}

export function gibsTileUrl(tile: GibsTile, date: string): string {
  const size = 2 ** tile.zoom
  const x = ((tile.x % size) + size) % size
  const y = Math.max(0, Math.min(size - 1, tile.y))
  return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${GIBS_LAYER}/default/${date}/GoogleMapsCompatible_Level9/${tile.zoom}/${y}/${x}.jpg`
}
