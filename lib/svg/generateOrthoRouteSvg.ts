// lib/svg/generateOrthoRouteSvg.ts
import { stringify, type INode } from "svgson";
import type { OrpFile } from "../orp-types.ts";
import type { OrsFile } from "../ors-types.ts";

export interface SvgGenerationOptions {
  /** Scale factor: pixels per mm. Default: 10 */
  scale?: number;
  /** Padding around the board in pixels. Default: 20 */
  padding?: number;
  /** Whether to show the board outline. Default: true */
  showBoardOutline?: boolean;
  /** Whether to show pads. Default: true */
  showPads?: boolean;
  /** Whether to show net connection lines (for ORP). Default: false */
  showNetConnections?: boolean;
  /** Whether to show tracks (for ORS). Default: true */
  showTracks?: boolean;
  /** Whether to show vias (for ORS). Default: true */
  showVias?: boolean;
  /** Background color. Default: "#f5f5f5" */
  backgroundColor?: string;
  /** Board outline color. Default: "#333" */
  boardOutlineColor?: string;
  /** Pad fill color. Default: "#c0a000" */
  padColor?: string;
  /** Track colors by layer. Falls back to default track color */
  layerColors?: Record<string, string>;
  /** Default track color. Default: "#cc0000" */
  trackColor?: string;
  /** Via fill color. Default: "#666" */
  viaColor?: string;
  /** Net connection line color. Default: "#0066cc" */
  netConnectionColor?: string;
}

const DEFAULT_OPTIONS: Required<SvgGenerationOptions> = {
  scale: 10,
  padding: 20,
  showBoardOutline: true,
  showPads: true,
  showNetConnections: false,
  showTracks: true,
  showVias: true,
  backgroundColor: "#f5f5f5",
  boardOutlineColor: "#333",
  padColor: "#c0a000",
  layerColors: {
    "F.Cu": "#cc0000",
    "B.Cu": "#0000cc",
    "In1.Cu": "#00cc00",
    "In2.Cu": "#cc00cc",
  },
  trackColor: "#cc0000",
  viaColor: "#666",
  netConnectionColor: "#0066cc",
};

function createNode(
  name: string,
  attributes: Record<string, string | number>,
  children: INode[] = [],
): INode {
  return {
    name,
    type: "element",
    value: "",
    attributes: Object.fromEntries(
      Object.entries(attributes).map(([k, v]) => [k, String(v)]),
    ),
    children,
  };
}

/**
 * Generate an SVG string from an ORP file (board definition with pads and nets).
 */
export function generateOrpSvg(
  orp: OrpFile,
  options: SvgGenerationOptions = {},
): string {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const bounds = orp.board_metadata.bounds;

  const boardWidth = bounds.x_max - bounds.x_min;
  const boardHeight = bounds.y_max - bounds.y_min;

  const svgWidth = boardWidth * opts.scale + opts.padding * 2;
  const svgHeight = boardHeight * opts.scale + opts.padding * 2;

  // Transform from board coords to SVG coords
  // SVG Y is inverted (0 at top), board Y increases upward
  const toSvgX = (x: number) => (x - bounds.x_min) * opts.scale + opts.padding;
  const toSvgY = (y: number) =>
    svgHeight - ((y - bounds.y_min) * opts.scale + opts.padding);

  const children: INode[] = [];

  // Background
  children.push(
    createNode("rect", {
      x: 0,
      y: 0,
      width: svgWidth,
      height: svgHeight,
      fill: opts.backgroundColor,
    }),
  );

  // Board outline
  if (opts.showBoardOutline) {
    children.push(
      createNode("rect", {
        x: opts.padding,
        y: opts.padding,
        width: boardWidth * opts.scale,
        height: boardHeight * opts.scale,
        fill: "none",
        stroke: opts.boardOutlineColor,
        "stroke-width": 2,
      }),
    );
  }

  // Net connection lines (ratsnest-style)
  if (opts.showNetConnections) {
    for (const [_netName, coords] of Object.entries(orp.nets)) {
      if (coords.length < 2) continue;
      // Draw lines connecting consecutive points in the net
      for (let i = 0; i < coords.length - 1; i++) {
        const coord1 = coords[i]!;
        const coord2 = coords[i + 1]!;
        const [x1, y1] = coord1;
        const [x2, y2] = coord2;
        children.push(
          createNode("line", {
            x1: toSvgX(x1),
            y1: toSvgY(y1),
            x2: toSvgX(x2),
            y2: toSvgY(y2),
            stroke: opts.netConnectionColor,
            "stroke-width": 1,
            "stroke-dasharray": "4,2",
          }),
        );
      }
    }
  }

  // Pads
  if (opts.showPads) {
    for (const pad of orp.pads) {
      const [x, y] = pad.position;
      // Use drill size as radius, with minimum visibility
      const radius = Math.max((pad.drill / 2) * opts.scale, 3);
      children.push(
        createNode("circle", {
          cx: toSvgX(x),
          cy: toSvgY(y),
          r: radius,
          fill: opts.padColor,
          stroke: "#000",
          "stroke-width": 1,
        }),
      );
    }
  }

  const svg = createNode(
    "svg",
    {
      width: svgWidth,
      height: svgHeight,
      xmlns: "http://www.w3.org/2000/svg",
    },
    children,
  );

  return stringify(svg);
}

/**
 * Generate an SVG string from an ORS file (routing solution with tracks and vias).
 */
export function generateOrsSvg(
  ors: OrsFile,
  bounds: { x_min: number; y_min: number; x_max: number; y_max: number },
  options: SvgGenerationOptions = {},
): string {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  const boardWidth = bounds.x_max - bounds.x_min;
  const boardHeight = bounds.y_max - bounds.y_min;

  const svgWidth = boardWidth * opts.scale + opts.padding * 2;
  const svgHeight = boardHeight * opts.scale + opts.padding * 2;

  const toSvgX = (x: number) => (x - bounds.x_min) * opts.scale + opts.padding;
  const toSvgY = (y: number) =>
    svgHeight - ((y - bounds.y_min) * opts.scale + opts.padding);

  const children: INode[] = [];

  // Background
  children.push(
    createNode("rect", {
      x: 0,
      y: 0,
      width: svgWidth,
      height: svgHeight,
      fill: opts.backgroundColor,
    }),
  );

  // Board outline
  if (opts.showBoardOutline) {
    children.push(
      createNode("rect", {
        x: opts.padding,
        y: opts.padding,
        width: boardWidth * opts.scale,
        height: boardHeight * opts.scale,
        fill: "none",
        stroke: opts.boardOutlineColor,
        "stroke-width": 2,
      }),
    );
  }

  // Collect all tracks and vias
  const allTracks: Array<{
    layer: string;
    start: { x: number; y: number };
    end: { x: number; y: number };
    width: number;
  }> = [];
  const allVias: Array<{
    position: { x: number; y: number };
    diameter: number;
    drill: number;
  }> = [];

  // From by_net structure
  for (const netGeom of Object.values(ors.geometry.by_net ?? {})) {
    allTracks.push(...netGeom.tracks);
    allVias.push(...netGeom.vias);
  }

  // From flat arrays if present
  if (ors.geometry.all_tracks) {
    allTracks.push(...ors.geometry.all_tracks);
  }
  if (ors.geometry.all_vias) {
    allVias.push(...ors.geometry.all_vias);
  }

  // Draw tracks
  if (opts.showTracks) {
    for (const track of allTracks) {
      const color =
        opts.layerColors?.[track.layer] ??
        DEFAULT_OPTIONS.layerColors[track.layer] ??
        opts.trackColor;
      const strokeWidth = Math.max(track.width * opts.scale, 1);
      children.push(
        createNode("line", {
          x1: toSvgX(track.start.x),
          y1: toSvgY(track.start.y),
          x2: toSvgX(track.end.x),
          y2: toSvgY(track.end.y),
          stroke: color,
          "stroke-width": strokeWidth,
          "stroke-linecap": "round",
        }),
      );
    }
  }

  // Draw vias
  if (opts.showVias) {
    for (const via of allVias) {
      const outerRadius = Math.max((via.diameter / 2) * opts.scale, 3);
      const innerRadius = Math.max((via.drill / 2) * opts.scale, 1);

      // Outer circle (via pad)
      children.push(
        createNode("circle", {
          cx: toSvgX(via.position.x),
          cy: toSvgY(via.position.y),
          r: outerRadius,
          fill: opts.viaColor,
        }),
      );

      // Inner circle (drill hole)
      children.push(
        createNode("circle", {
          cx: toSvgX(via.position.x),
          cy: toSvgY(via.position.y),
          r: innerRadius,
          fill: opts.backgroundColor,
        }),
      );
    }
  }

  const svg = createNode(
    "svg",
    {
      width: svgWidth,
      height: svgHeight,
      xmlns: "http://www.w3.org/2000/svg",
    },
    children,
  );

  return stringify(svg);
}

/**
 * Generate an SVG combining both ORP (board/pads) and ORS (routes) data.
 */
export function generateCombinedSvg(
  orp: OrpFile,
  ors: OrsFile,
  options: SvgGenerationOptions = {},
): string {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const bounds = orp.board_metadata.bounds;

  const boardWidth = bounds.x_max - bounds.x_min;
  const boardHeight = bounds.y_max - bounds.y_min;

  const svgWidth = boardWidth * opts.scale + opts.padding * 2;
  const svgHeight = boardHeight * opts.scale + opts.padding * 2;

  const toSvgX = (x: number) => (x - bounds.x_min) * opts.scale + opts.padding;
  const toSvgY = (y: number) =>
    svgHeight - ((y - bounds.y_min) * opts.scale + opts.padding);

  const children: INode[] = [];

  // Background
  children.push(
    createNode("rect", {
      x: 0,
      y: 0,
      width: svgWidth,
      height: svgHeight,
      fill: opts.backgroundColor,
    }),
  );

  // Board outline
  if (opts.showBoardOutline) {
    children.push(
      createNode("rect", {
        x: opts.padding,
        y: opts.padding,
        width: boardWidth * opts.scale,
        height: boardHeight * opts.scale,
        fill: "none",
        stroke: opts.boardOutlineColor,
        "stroke-width": 2,
      }),
    );
  }

  // Collect tracks and vias from ORS
  const allTracks: Array<{
    layer: string;
    start: { x: number; y: number };
    end: { x: number; y: number };
    width: number;
  }> = [];
  const allVias: Array<{
    position: { x: number; y: number };
    diameter: number;
    drill: number;
  }> = [];

  for (const netGeom of Object.values(ors.geometry.by_net ?? {})) {
    allTracks.push(...netGeom.tracks);
    allVias.push(...netGeom.vias);
  }
  if (ors.geometry.all_tracks) {
    allTracks.push(...ors.geometry.all_tracks);
  }
  if (ors.geometry.all_vias) {
    allVias.push(...ors.geometry.all_vias);
  }

  // Draw tracks
  if (opts.showTracks) {
    for (const track of allTracks) {
      const color =
        opts.layerColors?.[track.layer] ??
        DEFAULT_OPTIONS.layerColors[track.layer] ??
        opts.trackColor;
      const strokeWidth = Math.max(track.width * opts.scale, 1);
      children.push(
        createNode("line", {
          x1: toSvgX(track.start.x),
          y1: toSvgY(track.start.y),
          x2: toSvgX(track.end.x),
          y2: toSvgY(track.end.y),
          stroke: color,
          "stroke-width": strokeWidth,
          "stroke-linecap": "round",
        }),
      );
    }
  }

  // Draw vias
  if (opts.showVias) {
    for (const via of allVias) {
      const outerRadius = Math.max((via.diameter / 2) * opts.scale, 3);
      const innerRadius = Math.max((via.drill / 2) * opts.scale, 1);
      children.push(
        createNode("circle", {
          cx: toSvgX(via.position.x),
          cy: toSvgY(via.position.y),
          r: outerRadius,
          fill: opts.viaColor,
        }),
      );
      children.push(
        createNode("circle", {
          cx: toSvgX(via.position.x),
          cy: toSvgY(via.position.y),
          r: innerRadius,
          fill: opts.backgroundColor,
        }),
      );
    }
  }

  // Draw pads from ORP
  if (opts.showPads) {
    for (const pad of orp.pads) {
      const [x, y] = pad.position;
      const radius = Math.max((pad.drill / 2) * opts.scale, 3);
      children.push(
        createNode("circle", {
          cx: toSvgX(x),
          cy: toSvgY(y),
          r: radius,
          fill: opts.padColor,
          stroke: "#000",
          "stroke-width": 1,
        }),
      );
    }
  }

  const svg = createNode(
    "svg",
    {
      width: svgWidth,
      height: svgHeight,
      xmlns: "http://www.w3.org/2000/svg",
    },
    children,
  );

  return stringify(svg);
}
