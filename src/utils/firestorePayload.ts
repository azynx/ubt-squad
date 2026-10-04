/** Preserve Date/Timestamp/FieldValue objects; remove undefined in maps and arrays. */
export function removeUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.filter((item) => item !== undefined).map(removeUndefined) as T;
  }
  if (value !== null && typeof value === 'object' &&
      (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)) {
    return Object.fromEntries(Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .map(([key, item]) => [key, removeUndefined(item)])) as T;
  }
  return value;
}
