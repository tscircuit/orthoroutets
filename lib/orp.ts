// lib/orp.ts
import type {
  OrpFile,
  OrpGridParameters,
  OrpDrcRules,
  OrpBoardMetadata,
  OrpPad,
} from "./orp-types.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Runtime validation that a parsed JSON object "looks like" an ORP file.
 * Throws a helpful error if it doesn't.
 */
export function assertIsOrpFile(value: unknown): asserts value is OrpFile {
  if (!isRecord(value)) {
    throw new Error("ORP: expected top-level JSON object");
  }

  if (typeof value.format_version !== "string") {
    throw new Error("ORP: missing or invalid format_version");
  }

  if (!isRecord(value.board_metadata)) {
    throw new Error("ORP: missing or invalid board_metadata");
  }

  if (!Array.isArray(value.pads)) {
    throw new Error("ORP: missing or invalid pads array");
  }

  if (!isRecord(value.nets)) {
    throw new Error("ORP: missing or invalid nets");
  }

  if (!isRecord(value.drc_rules)) {
    throw new Error("ORP: missing or invalid drc_rules");
  }

  if (!isRecord(value.grid_parameters)) {
    throw new Error("ORP: missing or invalid grid_parameters");
  }
}

/**
 * Root document model for an OrthoRoute .ORP file.
 *
 * Follows the "root class with getString()" shape used by other tscircuit libs.
 */
export class OrpBoard {
  /** File format version, e.g. "1.0". */
  format_version: string;
  board_metadata: OrpBoardMetadata;
  pads: OrpPad[];
  nets: OrpFile["nets"];
  drc_rules: OrpDrcRules;
  grid_parameters: OrpGridParameters;

  /**
   * Any unknown / future top-level fields are preserved here and
   * re-emitted on serialization so we don't lose information.
   */
  readonly extras: Record<string, unknown>;

  constructor(init: OrpFile) {
    this.format_version = init.format_version;
    this.board_metadata = init.board_metadata;
    this.pads = init.pads;
    this.nets = init.nets;
    this.drc_rules = init.drc_rules;
    this.grid_parameters = init.grid_parameters;

    const knownKeys: (keyof OrpFile)[] = [
      "format_version",
      "board_metadata",
      "pads",
      "nets",
      "drc_rules",
      "grid_parameters",
    ];

    this.extras = Object.fromEntries(
      Object.entries(init).filter(
        ([key]) => !knownKeys.includes(key as keyof OrpFile),
      ),
    );
  }

  /**
   * Convert this board back into a plain JSON-compatible object.
   * This is what's actually stringified in getString() and gzip helpers.
   */
  toJSON(): OrpFile {
    return {
      format_version: this.format_version,
      board_metadata: this.board_metadata,
      pads: this.pads,
      nets: this.nets,
      drc_rules: this.drc_rules,
      grid_parameters: this.grid_parameters,
      ...this.extras,
    };
  }

  /**
   * Deterministic JSON string for this board (pretty-printed by default).
   */
  getString(indent = 2): string {
    return JSON.stringify(this.toJSON(), null, indent);
  }

  /**
   * Convenience: how many nets are defined?
   */
  get netCount(): number {
    return Object.keys(this.nets).length;
  }

  /**
   * Parse from a JSON string or already-parsed object.
   *
   * Throws if the data doesn't look like a valid ORP file.
   */
  static parse(input: string | unknown): OrpBoard {
    const raw = typeof input === "string" ? JSON.parse(input) : input;
    assertIsOrpFile(raw);
    return new OrpBoard(raw);
  }
}

/**
 * Top-level helper matching the pattern from other libraries.
 */
export function parseOrp(source: string): OrpBoard {
  return OrpBoard.parse(source);
}

export type {
  OrpFile,
  OrpBoardMetadata,
  OrpPad,
  OrpDrcRules,
  OrpGridParameters,
} from "./orp-types.ts";
