import type { GeometryDiagram } from "../../src/features/subjectHub/geometry/model";
const base = { version: 1 as const, title: "Оқу сызбасы", description: "Белгіленген нүктелер мен кесінділер — тек тест сызбасы." };
export const GEOMETRY_FIXTURES: GeometryDiagram[] = [
  { ...base, type: "triangle", points: [[0,0],[4,0],[0,3]], vertices: ["A","B","C"], sides: ["4","?","3"] },
  { ...base, type: "angle", degrees: 60 },
  { ...base, type: "circle", radius: 2, chord: [30,150], tangent: 0 },
  { ...base, type: "coordinate_plane", xRange: [-5,5], yRange: [-5,5], points: [{id:"A",at:[-2,1],label:"A"},{id:"B",at:[3,4],label:"B"}], segments:[{id:"AB",from:[-2,1],to:[3,4],label:"AB"}] },
  { ...base, type: "vector3d", from:[0,0,0], to:[3,4,2], label:"a⃗" },
  { ...base, type: "solid", kind:"rectangular_prism", dimensions:[4,2,3], height:true },
];
