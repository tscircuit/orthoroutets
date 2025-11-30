// lib/orp-types.ts

/** A 2D coordinate in board space (mm). */
export type OrpCoordinate = [number, number];

export interface OrpBoardBounds {
  x_min: number;
  y_min: number;
  x_max: number;
  y_max: number;
}

export interface OrpBoardMetadata {
  filename: string;
  bounds: OrpBoardBounds;
  layer_count: number;

  /** Allow future metadata fields without breaking typing. */
  [key: string]: unknown;
}

export interface OrpPad {
  /** [x, y] in mm, relative to board origin. */
  position: OrpCoordinate;
  /** KiCad net name, e.g. "VCC". */
  net: string;
  /** Drill diameter in mm. */
  drill: number;
  /** KiCad layer mask bitfield. */
  layer_mask: number;

  [key: string]: unknown;
}

export interface OrpDrcRules {
  clearance: number;
  track_width: number;
  via_diameter: number;
  via_drill: number;
  min_drill: number;

  [key: string]: unknown;
}

export interface OrpGridParameters {
  pitch: number;

  [key: string]: unknown;
}

/**
 * Top-level ORP file structure (uncompressed JSON inside the .ORP gzip).
 */
export interface OrpFile {
  format_version: string;
  board_metadata: OrpBoardMetadata;
  pads: OrpPad[];
  /**
   * Nets with terminal coordinates, e.g.
   * { "VCC": [[150.5, 100.2], [175.3, 120.5]] }
   */
  nets: Record<string, OrpCoordinate[]>;
  drc_rules: OrpDrcRules;
  grid_parameters: OrpGridParameters;

  /** Forward-compatibility for future top-level fields. */
  [key: string]: unknown;
}
