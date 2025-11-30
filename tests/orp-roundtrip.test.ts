// tests/orp-roundtrip.test.ts
import { test, expect } from "bun:test";
import { OrpBoard } from "../lib/orp.ts";

test("ORP JSON round-trips through OrpBoard", () => {
  const original = {
    format_version: "1.0",
    board_metadata: {
      filename: "Test.kicad_pcb",
      bounds: { x_min: 0, y_min: 0, x_max: 10, y_max: 10 },
      layer_count: 2,
    },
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
  };

  const board = OrpBoard.parse(JSON.stringify(original));
  const roundTripped = JSON.parse(board.getString());

  expect(roundTripped).toEqual(original);
});
