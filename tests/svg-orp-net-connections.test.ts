import { expect, test } from "bun:test";
import { generateOrpSvg } from "../lib/svg/generateOrthoRouteSvg.ts";
import type { OrpFile } from "../lib/orp-types.ts";

const sampleOrp: OrpFile = {
  format_version: "1.0",
  board_metadata: {
    filename: "TestBoard.kicad_pcb",
    bounds: { x_min: 0, y_min: 0, x_max: 20, y_max: 15 },
    layer_count: 2,
  },
  pads: [
    { position: [5, 5], net: "VCC", drill: 0.8, layer_mask: 1 },
    { position: [15, 5], net: "VCC", drill: 0.8, layer_mask: 1 },
    { position: [5, 10], net: "GND", drill: 0.8, layer_mask: 1 },
    { position: [15, 10], net: "GND", drill: 0.8, layer_mask: 1 },
  ],
  nets: {
    VCC: [
      [5, 5],
      [15, 5],
    ],
    GND: [
      [5, 10],
      [15, 10],
    ],
  },
  drc_rules: {
    clearance: 0.15,
    track_width: 0.25,
    via_diameter: 0.6,
    via_drill: 0.3,
    min_drill: 0.2,
  },
  grid_parameters: { pitch: 0.4 },
};

test("orp svg with net connections shown", async () => {
  const svg = generateOrpSvg(sampleOrp, { showNetConnections: true });
  await expect(svg).toMatchSvgSnapshot(import.meta.path);
});
