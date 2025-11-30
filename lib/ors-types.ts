// lib/ors-types.ts

export interface OrsPoint {
  x: number;
  y: number;

  [key: string]: unknown;
}

export interface OrsTrack {
  layer: string;
  start: OrsPoint;
  end: OrsPoint;
  width: number;

  [key: string]: unknown;
}

export interface OrsVia {
  position: OrsPoint;
  from_layer: string;
  to_layer: string;
  diameter: number;
  drill: number;

  [key: string]: unknown;
}

export interface OrsNetGeometry {
  net_id: string;
  tracks: OrsTrack[];
  vias: OrsVia[];

  [key: string]: unknown;
}

export interface OrsGeometry {
  by_net: Record<string, OrsNetGeometry>;
  all_tracks?: OrsTrack[];
  all_vias?: OrsVia[];
  layer_usage?: Record<string, number>;

  [key: string]: unknown;
}

export interface OrsIterationMetrics {
  iteration: number;
  overuse_count: number;
  nets_routed: number;
  overflow_cost: number;
  wirelength: number;
  via_count: number;
  iteration_time_seconds: number;

  [key: string]: unknown;
}

export interface OrsMetadata {
  export_timestamp: string; // ISO string
  orthoroute_version: string;
  board_name: string;
  total_iterations: number;
  converged: boolean;
  total_time_seconds: number;
  notes: string;

  [key: string]: unknown;
}

export interface OrsStatistics {
  total_tracks: number;
  total_vias: number;
  total_wirelength_mm: number;
  nets_routed: number;
  final_overuse_count: number;
  final_overflow_cost: number;
  converged: boolean;
  iterations_completed: number;

  [key: string]: unknown;
}

/**
 * Top-level ORS file structure (uncompressed JSON inside the .ORS gzip).
 */
export interface OrsFile {
  format_version: string;
  geometry: OrsGeometry;
  iteration_metrics: OrsIterationMetrics[];
  metadata: OrsMetadata;
  statistics: OrsStatistics;

  [key: string]: unknown;
}
