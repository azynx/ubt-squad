/** JSON-only, versioned contract. No topic IDs, executable code or course dependencies. */
export type Point2 = readonly [number, number];
export type Point3 = readonly [number, number, number];
export type Theme = "paper" | "dark";
export interface VisualBase {
  version: 1;
  type: string;
  title: string;
  description: string;
  highlights?: string[];
  /** Annotation positions use the shared 360×280 canvas coordinate space. */
  annotations?: { id: string; at: Point2; label: string }[];
}
export interface TriangleSpec extends VisualBase {
  type: "triangle";
  points: [Point2, Point2, Point2];
  vertices?: [string, string, string];
  sides?: [string, string, string];
  angles?: [string, string, string];
  rightAngle?: 0 | 1 | 2;
  equalSides?: (0 | 1 | 2)[];
  altitude?: 0 | 1 | 2;
  median?: 0 | 1 | 2;
  bisector?: 0 | 1 | 2;
  area?: boolean;
  /** Squares erected externally on each side, for area-based Pythagoras explanation. */
  squares?: boolean;
}
export interface AngleSpec extends VisualBase {
  type: "angle";
  degrees: number;
  label?: string;
}
export interface QuadrilateralSpec extends VisualBase {
  type: "quadrilateral";
  points: [Point2, Point2, Point2, Point2];
  vertices?: [string, string, string, string];
  diagonal?: boolean;
  area?: boolean;
}
export interface CircleSpec extends VisualBase {
  type: "circle";
  radius?: number;
  diameter?: boolean;
  chord?: [number, number];
  tangent?: number;
  secant?: [number, number];
  arc?: [number, number];
  centralAngle?: [number, number];
  inscribedAngle?: [number, number, number];
  sector?: [number, number];
}
export interface PlotPoint {
  id: string;
  at: Point2;
  label?: string;
  projection?: boolean;
}
export interface PlotSegment {
  id: string;
  from: Point2;
  to: Point2;
  label?: string;
  vector?: boolean;
  line?: boolean;
}
export interface Curve {
  id: string;
  kind: "linear" | "quadratic" | "exponential" | "logarithmic";
  a?: number;
  b?: number;
  c?: number;
  shift?: Point2;
}
export interface CoordinateSpec extends VisualBase {
  type: "coordinate_plane" | "function";
  xRange: Point2;
  yRange: Point2;
  points?: PlotPoint[];
  segments?: PlotSegment[];
  curves?: Curve[];
  distance?: [Point2, Point2];
  midpoint?: [Point2, Point2];
  /** Original point and affine image; no executable function in stored content. */
  transformation?: {
    point: Point2;
    translate: Point2;
    scale?: number;
    rotation?: number;
  };
  intersections?: PlotPoint[];
}
export interface Interval {
  from: number | null;
  to: number | null;
  closedFrom?: boolean;
  closedTo?: boolean;
  label?: string;
}
export interface NumberLineSpec extends VisualBase {
  type: "number_line";
  range: Point2;
  intervals: Interval[];
}
export interface UnitCircleSpec extends VisualBase {
  type: "unit_circle";
  degrees: number;
  tangent?: boolean;
  standardAngles?: boolean;
}
export interface VectorSpec extends VisualBase {
  type: "vector";
  a: Point2;
  b?: Point2;
  operation?: "addition" | "subtraction" | "scalar" | "dot";
  scalar?: number;
  showAngle?: boolean;
}
export type SolidKind =
  | "cube"
  | "rectangular_prism"
  | "prism"
  | "pyramid"
  | "cylinder"
  | "cone"
  | "sphere";
export interface SolidSpec extends VisualBase {
  type: "solid";
  kind: SolidKind;
  dimensions?: Point3;
  vertices?: string[];
  height?: boolean;
  diagonal?: boolean;
  radius?: boolean;
  section?: boolean;
}
export type MathVisualSpec =
  | TriangleSpec
  | AngleSpec
  | QuadrilateralSpec
  | CircleSpec
  | CoordinateSpec
  | NumberLineSpec
  | UnitCircleSpec
  | VectorSpec
  | SolidSpec;
export interface VisualProps {
  theme?: Theme;
  animate?: boolean;
}
export type MathNode =
  | { kind: "text"; value: string }
  | { kind: "row"; items: MathNode[] }
  | { kind: "fraction"; numerator: MathNode; denominator: MathNode }
  | { kind: "root"; value: MathNode }
  | { kind: "power" | "subscript"; base: MathNode; value: MathNode }
  | { kind: "vector"; value: MathNode }
  | { kind: "system"; rows: MathNode[] };
