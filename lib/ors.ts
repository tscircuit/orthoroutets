// lib/ors.ts
import type {
  OrsFile,
  OrsGeometry,
  OrsIterationMetrics,
  OrsMetadata,
  OrsStatistics,
} from "./ors-types.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Runtime validation that a parsed JSON object "looks like" an ORS file.
 */
export function assertIsOrsFile(value: unknown): asserts value is OrsFile {
  if (!isRecord(value)) {
    throw new Error("ORS: expected top-level JSON object");
  }

  if (typeof value.format_version !== "string") {
    throw new Error("ORS: missing or invalid format_version");
  }

  if (!isRecord(value.geometry)) {
    throw new Error("ORS: missing or invalid geometry");
  }

  if (!Array.isArray(value.iteration_metrics)) {
    throw new Error("ORS: missing or invalid iteration_metrics array");
  }

  if (!isRecord(value.metadata)) {
    throw new Error("ORS: missing or invalid metadata");
  }

  if (!isRecord(value.statistics)) {
    throw new Error("ORS: missing or invalid statistics");
  }
}

/**
 * Root document model for an OrthoRoute .ORS file.
 */
export class OrsSolution {
  format_version: string;
  geometry: OrsGeometry;
  iteration_metrics: OrsIterationMetrics[];
  metadata: OrsMetadata;
  statistics: OrsStatistics;

  readonly extras: Record<string, unknown>;

  constructor(init: OrsFile) {
    this.format_version = init.format_version;
    this.geometry = init.geometry;
    this.iteration_metrics = init.iteration_metrics;
    this.metadata = init.metadata;
    this.statistics = init.statistics;

    const knownKeys: (keyof OrsFile)[] = [
      "format_version",
      "geometry",
      "iteration_metrics",
      "metadata",
      "statistics",
    ];

    this.extras = Object.fromEntries(
      Object.entries(init).filter(
        ([key]) => !knownKeys.includes(key as keyof OrsFile),
      ),
    );
  }

  toJSON(): OrsFile {
    return {
      format_version: this.format_version,
      geometry: this.geometry,
      iteration_metrics: this.iteration_metrics,
      metadata: this.metadata,
      statistics: this.statistics,
      ...this.extras,
    };
  }

  getString(indent = 2): string {
    return JSON.stringify(this.toJSON(), null, indent);
  }

  /**
   * True if the router converged (prefers metadata.converged but falls
   * back to statistics.converged if necessary).
   */
  get converged(): boolean {
    if (typeof this.metadata.converged === "boolean") {
      return this.metadata.converged;
    }
    return this.statistics.converged;
  }

  /**
   * Number of nets that have any geometry.
   */
  get routedNetCount(): number {
    return Object.keys(this.geometry.by_net ?? {}).length;
  }

  static parse(input: string | unknown): OrsSolution {
    const raw = typeof input === "string" ? JSON.parse(input) : input;
    assertIsOrsFile(raw);
    return new OrsSolution(raw);
  }
}

/**
 * Top-level helper.
 */
export function parseOrs(source: string): OrsSolution {
  return OrsSolution.parse(source);
}

export type {
  OrsFile,
  OrsGeometry,
  OrsIterationMetrics,
  OrsMetadata,
  OrsStatistics,
} from "./ors-types.ts";
