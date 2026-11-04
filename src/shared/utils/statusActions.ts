export function removeRowsByIds<T extends { id: string }>(rows: T[], ids: string[]) {
  return rows.filter((row) => !ids.includes(row.id));
}

export function updateRowsStatusByIds<T extends { id: string }>(
  rows: T[],
  ids: string[],
  patch: Partial<T>,
) {
  return rows.map((row) => (ids.includes(row.id) ? { ...row, ...patch } : row));
}
