import { expect, test } from "bun:test"
import type { OrpFile } from "../lib/orp-types"
import type { OrsFile } from "../lib/ors-types"
import {
  generateCombinedSvg,
  generateOrsSvg,
} from "../lib/svg/generateOrthoRouteSvg"

test("does not duplicate tracks and vias when ORS contains both by_net and all_tracks/all_vias", () => {
  const track = {
    layer: "F.Cu",
    start: { x: 5, y: 5 },
    end: { x: 15, y: 5 },
    width: 0.25,
  }
  const via = {
    position: { x: 15, y: 5 },
    from_layer: "F.Cu",
    to_layer: "B.Cu",
    diameter: 0.6,
    drill: 0.3,
  }
  const ors: OrsFile = {
    format_version: "1.0",
    geometry: {
      by_net: {
        VCC: { net_id: "VCC", tracks: [track], vias: [via] },
      },
      all_tracks: [{ ...track }],
      all_vias: [{ ...via }],
    },
    iteration_metrics: [],
    metadata: {
      export_timestamp: "2024-01-01T00:00:00Z",
      orthoroute_version: "1.0.0",
      board_name: "TestBoard",
      total_iterations: 1,
      converged: true,
      total_time_seconds: 0.1,
      notes: "",
    },
    statistics: {
      total_tracks: 1,
      total_vias: 1,
      total_wirelength_mm: 10,
      nets_routed: 1,
      final_overuse_count: 0,
      final_overflow_cost: 0,
      converged: true,
      iterations_completed: 1,
    },
  }
  const bounds = { x_min: 0, y_min: 0, x_max: 20, y_max: 15 }
  const orp: OrpFile = {
    format_version: "1.0",
    board_metadata: { filename: "TestBoard", bounds, layer_count: 2 },
    pads: [],
    nets: {},
    drc_rules: {
      clearance: 0.15,
      track_width: 0.25,
      via_diameter: 0.6,
      via_drill: 0.3,
      min_drill: 0.2,
    },
    grid_parameters: { pitch: 0.4 },
  }

  const orsSvg = generateOrsSvg(ors, bounds)
  expect(orsSvg.match(/<line\b/g)).toHaveLength(1)
  expect(orsSvg.match(/<circle\b/g)).toHaveLength(2)

  const combinedSvg = generateCombinedSvg(orp, ors)
  expect(combinedSvg.match(/<line\b/g)).toHaveLength(1)
  expect(combinedSvg.match(/<circle\b/g)).toHaveLength(2)
})
