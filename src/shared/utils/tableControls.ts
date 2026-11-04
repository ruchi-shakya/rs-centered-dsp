export function toggleSelectionValue(current: string[], value: string) {
  return current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value];
}

export function toggleSelectAllPageItems(current: string[], pageIds: string[]) {
  const allSelected = pageIds.length > 0 && pageIds.every((id) => current.includes(id));
  return allSelected
    ? current.filter((id) => !pageIds.includes(id))
    : Array.from(new Set([...current, ...pageIds]));
}

export function toggleOrderedVisibleColumn<T extends string>(current: T[], columnKey: T, orderedKeys: readonly T[]) {
  if (current.includes(columnKey)) {
    if (current.length === 1) return current;
    return current.filter((key) => key !== columnKey);
  }

  return orderedKeys.filter((key) => key === columnKey || current.includes(key));
}

export function toggleAppendVisibleColumn<T extends string>(current: T[], columnKey: T, lockedKeys: readonly T[] = []) {
  if (lockedKeys.includes(columnKey)) return current;
  if (current.includes(columnKey)) {
    const next = current.filter((key) => key !== columnKey);
    return next.length ? next : current;
  }
  return [...current, columnKey];
}

export function toggleTrailingColumnsWithLimit(
  current: string[],
  columnKey: string,
  trailingKeys: readonly string[],
  maxBaseColumns: number,
) {
  if (trailingKeys.includes(columnKey)) return current;
  const baseCurrent = current.filter((item) => !trailingKeys.includes(item));
  if (baseCurrent.includes(columnKey)) {
    return [...baseCurrent.filter((entry) => entry !== columnKey), ...trailingKeys];
  }
  if (baseCurrent.length >= maxBaseColumns) {
    return [...baseCurrent, ...trailingKeys];
  }
  return [...baseCurrent, columnKey, ...trailingKeys];
}
