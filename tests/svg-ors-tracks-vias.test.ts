import { expect, test } from "bun:test";
import { generateOrsSvg } from "../lib/svg/generateOrthoRouteSvg.ts";
import type { OrsFile } from "../lib/ors-types.ts";

const sampleOrs: OrsFile = {
  format_version: "1.0",
  geometry: {
    by_net: {
      VCC: {
        net_id: "VCC",
        tracks: [
          {
            layer: "F.Cu",
            start: { x: 5, y: 5 },
            end: { x: 10, y: 5 },
            width: 0.25,
          },
          {
            layer: "F.Cu",
            start: { x: 10, y: 5 },
            end: { x: 15, y: 5 },
            width: 0.25,
          },
        ],
        vias: [],
      },
      GND: {
        net_id: "GND",
        tracks: [
          {
            layer: "F.Cu",
            start: { x: 5, y: 10 },
            end: { x: 8, y: 10 },
            width: 0.25,
          },
          {
            layer: "B.Cu",
            start: { x: 8, y: 10 },
            end: { x: 15, y: 10 },
            width: 0.25,
          },
        ],
        vias: [{ position: { x: 8, y: 10 }, from_layer: "F.Cu", to_layer: "B.Cu", diameter: 0.6, drill: 0.3 }],
      },
    },
  },
  iteration_metrics: [],
  metadata: {
    export_timestamp: "2024-01-01T00:00:00Z",
    orthoroute_version: "1.0.0",
    board_name: "TestBoard",
    total_iterations: 10,
    converged: true,
    total_time_seconds: 1.5,
    notes: "",
  },
  statistics: {
    total_tracks: 4,
    total_vias: 1,
    total_wirelength_mm: 25,
    nets_routed: 2,
    final_overuse_count: 0,
    final_overflow_cost: 0,
    converged: true,
    iterations_completed: 10,
  },
};

const bounds = { x_min: 0, y_min: 0, x_max: 20, y_max: 15 };

test("ors svg with tracks and vias", async () => {
  const svg = generateOrsSvg(sampleOrs, bounds);
  await expect(svg).toMatchSvgSnapshot(import.meta.path);
});
