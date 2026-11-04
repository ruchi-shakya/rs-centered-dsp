export type BulkAction = "activate" | "pause" | "delete";
export type LegacyBulkAction = BulkAction | "active";

export function normalizeBulkAction(action: LegacyBulkAction): BulkAction {
  return action === "active" ? "activate" : action;
}

export function getNamesForIds<T extends { id: string }>(
  ids: string[],
  rows: T[],
  getName: (row: T) => string,
) {
  return ids.map((id) => rows.find((row) => row.id === id)).filter(Boolean).map((row) => getName(row as T));
}

export function buildNamedActionIntent<T extends { id: string }>(options: {
  ids: string[];
  rows: T[];
  action: LegacyBulkAction;
  getName: (row: T) => string;
}) {
  const names = getNamesForIds(options.ids, options.rows, options.getName);
  return {
    ids: [...options.ids],
    names,
    action: normalizeBulkAction(options.action),
  };
}
