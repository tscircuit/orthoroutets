// lib/node-gzip.ts
// Helpers for working with actual .ORP / .ORS files using gzip compression.
// Uses pako for pure JavaScript gzip support (works in Node.js and browsers).

import pako from "pako";
import { OrpBoard } from "./orp.ts";
import { OrsSolution } from "./ors.ts";

export type GzipInput = Uint8Array | ArrayBuffer;

function toUint8Array(input: GzipInput): Uint8Array {
  if (input instanceof Uint8Array) return input;
  return new Uint8Array(input);
}

/**
 * Parse an ORP board from a gzip-compressed .ORP buffer.
 */
export function parseOrpFromGzip(buffer: GzipInput): OrpBoard {
  const decompressed = pako.ungzip(toUint8Array(buffer));
  const json = new TextDecoder().decode(decompressed);
  return OrpBoard.parse(json);
}

/**
 * Parse an ORS solution from a gzip-compressed .ORS buffer.
 */
export function parseOrsFromGzip(buffer: GzipInput): OrsSolution {
  const decompressed = pako.ungzip(toUint8Array(buffer));
  const json = new TextDecoder().decode(decompressed);
  return OrsSolution.parse(json);
}

/**
 * Serialize an ORP board into a gzip-compressed Uint8Array suitable for
 * writing to a .ORP file.
 */
export function serializeOrpToGzip(board: OrpBoard): Uint8Array {
  const json = board.getString();
  return pako.gzip(json);
}

/**
 * Serialize an ORS solution into a gzip-compressed Uint8Array suitable for
 * writing to a .ORS file.
 */
export function serializeOrsToGzip(solution: OrsSolution): Uint8Array {
  const json = solution.getString();
  return pako.gzip(json);
}
