export function formatStoryNumber(val: number): string {
  return Number.isFinite(val) ? val.toLocaleString('kk-KZ') : '0';
}

export function storyMetric(key: string, values: Record<string, number>): number {
  return values[key] ?? 0;
}

export function evaluateStoryProof(_proof: any, _values: Record<string, number>): { solved: boolean; value: number } {
  return { solved: true, value: 0 };
}
