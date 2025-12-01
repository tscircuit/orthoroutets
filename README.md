# orthoroutets

Read and write to [ORP or ORS formats](https://github.com/bbenchoff/OrthoRoute/blob/main/docs/ORP_ORS_file_formats.md) of the OrthoRoute autorouter.

## Installation

```bash
npm install orthoroutets
```

## Usage

### Parsing

#### From JSON String

```ts
import { parseOrp, parseOrs } from "orthoroutets";

// Parse ORP (board/problem definition)
const orpBoard = parseOrp(jsonString);

// Parse ORS (routing solution)
const orsSolution = parseOrs(jsonString);
```

#### From Gzip-Compressed Files

ORP/ORS files are gzip-compressed JSON. Use the gzip helpers to read them directly:

```ts
import { parseOrpFromGzip, parseOrsFromGzip } from "orthoroutets";
import { readFileSync } from "fs";

const orpBuffer = readFileSync("board.orp");
const orpBoard = parseOrpFromGzip(orpBuffer);

const orsBuffer = readFileSync("solution.ors");
const orsSolution = parseOrsFromGzip(orsBuffer);
```

### Serializing

#### To JSON String

```ts
// Get pretty-printed JSON (default indent: 2)
const json = orpBoard.getString();

// Or with custom indentation
const compactJson = orpBoard.getString(0);
```

#### To Gzip for Writing Files

```ts
import { serializeOrpToGzip, serializeOrsToGzip } from "orthoroutets";
import { writeFileSync } from "fs";

const gzipData = serializeOrpToGzip(orpBoard);
writeFileSync("board.orp", gzipData);

const solutionGzip = serializeOrsToGzip(orsSolution);
writeFileSync("solution.ors", solutionGzip);
```

### Constructing from Scratch

#### OrpBoard (Problem Definition)

```ts
import { OrpBoard } from "orthoroutets";

const board = new OrpBoard({
  format_version: "1.0",
  board_metadata: {
    filename: "my_board.kicad_pcb",
    bounds: { x_min: 0, y_min: 0, x_max: 100, y_max: 80 },
    layer_count: 2,
  },
  pads: [
    { position: [10, 20], net: "VCC", drill: 0.8, layer_mask: 15 },
    { position: [50, 20], net: "VCC", drill: 0.8, layer_mask: 15 },
    { position: [30, 60], net: "GND", drill: 0.8, layer_mask: 15 },
  ],
  nets: {
    VCC: [[10, 20], [50, 20]],
    GND: [[30, 60]],
  },
  drc_rules: {
    clearance: 0.2,
    track_width: 0.25,
    via_diameter: 0.8,
    via_drill: 0.4,
    min_drill: 0.3,
  },
  grid_parameters: {
    pitch: 0.1,
  },
});

console.log(board.netCount); // 2
```

#### OrsSolution (Routing Solution)

```ts
import { OrsSolution } from "orthoroutets";

const solution = new OrsSolution({
  format_version: "1.0",
  metadata: {
    export_timestamp: new Date().toISOString(),
    orthoroute_version: "1.0.0",
    board_name: "my_board",
    total_iterations: 50,
    converged: true,
    total_time_seconds: 12.5,
    notes: "Routing completed successfully",
  },
  geometry: {
    by_net: {
      VCC: {
        net_id: "VCC",
        tracks: [
          {
            layer: "F.Cu",
            start: { x: 10, y: 20 },
            end: { x: 50, y: 20 },
            width: 0.25,
          },
        ],
        vias: [],
      },
    },
  },
  iteration_metrics: [
    {
      iteration: 1,
      overuse_count: 5,
      nets_routed: 1,
      overflow_cost: 10.5,
      wirelength: 40,
      via_count: 0,
      iteration_time_seconds: 0.25,
    },
  ],
  statistics: {
    total_tracks: 1,
    total_vias: 0,
    total_wirelength_mm: 40,
    nets_routed: 1,
    final_overuse_count: 0,
    final_overflow_cost: 0,
    converged: true,
    iterations_completed: 50,
  },
});

console.log(solution.converged); // true
console.log(solution.routedNetCount); // 1
```

### Accessing Data

Both classes provide convenient accessors:

```ts
// OrpBoard
board.format_version; // "1.0"
board.board_metadata; // { filename, bounds, layer_count }
board.pads; // Array of pad definitions
board.nets; // Record<string, [number, number][]>
board.drc_rules; // { clearance, track_width, ... }
board.grid_parameters; // { pitch, ... }
board.netCount; // Number of nets

// OrsSolution
solution.format_version; // "1.0"
solution.metadata; // { export_timestamp, converged, ... }
solution.geometry; // { by_net: Record<string, OrsNetGeometry> }
solution.iteration_metrics; // Array of per-iteration stats
solution.statistics; // Final routing statistics
solution.converged; // Boolean (checks metadata first, then statistics)
solution.routedNetCount; // Number of nets with geometry
```

### Converting to Plain Objects

Use `toJSON()` to get a plain object representation:

```ts
const plainOrp = board.toJSON();
const plainOrs = solution.toJSON();
```
