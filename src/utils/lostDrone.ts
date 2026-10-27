export const ROUTE_POINTS = [
  { id: 'A', x: 20, y: 50 },
  { id: 'B', x: 40, y: 30 },
  { id: 'C', x: 60, y: 70 },
  { id: 'D', x: 80, y: 50 }
];

export function lostDroneSolved(_beat: any, state: any): boolean {
  return Boolean(state?.resolved || state?.solved);
}

export function validRoute(route: string[]): boolean {
  return route.length >= 2;
}
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
