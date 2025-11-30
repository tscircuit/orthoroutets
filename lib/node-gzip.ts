// lib/node-gzip.ts
// Node-only helpers for working with actual .ORP / .ORS files.
//
// If you're bundling for the browser, don't import from this module;
// instead, handle gzip separately and use parseOrp/parseOrs on the JSON.

import { gzipSync, gunzipSync } from "node:zlib";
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
  const json = gunzipSync(toUint8Array(buffer)).toString("utf8");
  return OrpBoard.parse(json);
}

/**
 * Parse an ORS solution from a gzip-compressed .ORS buffer.
 */
export function parseOrsFromGzip(buffer: GzipInput): OrsSolution {
  const json = gunzipSync(toUint8Array(buffer)).toString("utf8");
  return OrsSolution.parse(json);
}

/**
 * Serialize an ORP board into a gzip-compressed Uint8Array suitable for
 * writing to a .ORP file.
 */
export function serializeOrpToGzip(board: OrpBoard): Uint8Array {
  const json = board.getString();
  return gzipSync(json);
}

/**
 * Serialize an ORS solution into a gzip-compressed Uint8Array suitable for
 * writing to a .ORS file.
 */
export function serializeOrsToGzip(solution: OrsSolution): Uint8Array {
  const json = solution.getString();
  return gzipSync(json);
}
