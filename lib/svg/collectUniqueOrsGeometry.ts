import type { OrsGeometry, OrsTrack, OrsVia } from "../ors-types"

export function collectUniqueOrsGeometry(geometry: OrsGeometry): {
  allTracks: OrsTrack[]
  allVias: OrsVia[]
} {
  const allTracks: OrsTrack[] = []
  const allVias: OrsVia[] = []
  const seenTrackKeys = new Set<string>()
  const seenViaKeys = new Set<string>()

  for (const netGeom of Object.values(geometry.by_net ?? {})) {
    for (const track of netGeom.tracks) {
      const trackKey = `${track.layer}:${track.start.x},${track.start.y}->${track.end.x},${track.end.y}:${track.width}`
      if (!seenTrackKeys.has(trackKey)) {
        seenTrackKeys.add(trackKey)
        allTracks.push(track)
      }
    }
    for (const via of netGeom.vias) {
      const viaKey = `${via.position.x},${via.position.y}:${via.from_layer}:${via.to_layer}:${via.diameter}:${via.drill}`
      if (!seenViaKeys.has(viaKey)) {
        seenViaKeys.add(viaKey)
        allVias.push(via)
      }
    }
  }

  for (const track of geometry.all_tracks ?? []) {
    const trackKey = `${track.layer}:${track.start.x},${track.start.y}->${track.end.x},${track.end.y}:${track.width}`
    if (!seenTrackKeys.has(trackKey)) {
      seenTrackKeys.add(trackKey)
      allTracks.push(track)
    }
  }

  for (const via of geometry.all_vias ?? []) {
    const viaKey = `${via.position.x},${via.position.y}:${via.from_layer}:${via.to_layer}:${via.diameter}:${via.drill}`
    if (!seenViaKeys.has(viaKey)) {
      seenViaKeys.add(viaKey)
      allVias.push(via)
    }
  }

  return { allTracks, allVias }
}
