export function isGeometryVisual(value: unknown): boolean {
  return Boolean(
    value &&
    typeof value === 'object' &&
    ('geometry' in (value as any) || 'solid' in (value as any) || 'diagram' in (value as any))
  );
}
