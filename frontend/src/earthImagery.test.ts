import { describe, expect, it } from 'vitest'
import { gibsAreaOverlay, gibsTile, gibsTilePosition, gibsTileUrl } from './earthImagery'
import type { EarthArea, EarthPoint } from './earthImagery'

function areaAround(center: EarthPoint, size: number): EarthArea {
  return {
    north: center.lat + size / 2,
    south: center.lat - size / 2,
    east: center.lon + size / 2,
    west: center.lon - size / 2,
    center,
  }
}

describe('NASA GIBS tile selection', () => {
  it.each([
    [{ lat: 0, lon: 0 }, { zoom: 5, x: 16, y: 16 }],
    [{ lat: 0, lon: -180 }, { zoom: 5, x: 0, y: 16 }],
    [{ lat: 0, lon: 180 }, { zoom: 5, x: 32, y: 16 }],
    [{ lat: 90, lon: 45 }, { zoom: 5, x: 20, y: 0 }],
    [{ lat: -90, lon: 45 }, { zoom: 5, x: 20, y: 31 }],
  ] as const)('maps %o to a stable Web Mercator tile', (point, expected) => {
    expect(gibsTile(point)).toEqual(expected)
  })

  it('uses closer imagery detail for a smaller selected square', () => {
    const center = { lat: 20, lon: 85 }
    const broad = gibsTile(center, areaAround(center, 12))
    const close = gibsTile(center, areaAround(center, .5))
    expect(close.zoom).toBeGreaterThan(broad.zoom)
    expect(close.zoom).toBeLessThanOrEqual(8)
  })

  it('keeps a square centered on the selected coordinate inside the 3-by-3 mosaic', () => {
    const center = { lat: 0, lon: 0 }
    const area = areaAround(center, 2)
    const tile = gibsTile(center, area)
    const marker = gibsTilePosition(center, tile)
    const overlay = gibsAreaOverlay(area, tile)
    expect(marker.x).toBeCloseTo(1 / 3)
    expect(marker.y).toBeCloseTo(1 / 3)
    expect(overlay.left).toBeGreaterThan(0)
    expect(overlay.top).toBeGreaterThan(0)
    expect(overlay.left + overlay.width).toBeLessThan(1)
    expect(overlay.top + overlay.height).toBeLessThan(1)
    expect(overlay.width).toBeGreaterThan(0)
    expect(overlay.height).toBeGreaterThan(0)
  })

  it('wraps tile requests at the antimeridian and clamps polar rows', () => {
    expect(gibsTileUrl({ zoom: 3, x: 8, y: -1 }, '2026-11-20')).toContain('/3/0/0.jpg')
    expect(gibsTileUrl({ zoom: 3, x: -1, y: 9 }, '2026-11-20')).toContain('/3/7/7.jpg')
  })
})
