const isPrimitive = (value: unknown): value is string | number | boolean =>
  typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';

const matchesQuery = (value: unknown, query: string, seen: WeakSet<object>): boolean => {
  if (isPrimitive(value)) {
    return String(value).toLowerCase().includes(query);
  }

  if (typeof value !== 'object' || value === null) {
    return false;
  }

  if (seen.has(value)) {
    return false;
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.some((item) => matchesQuery(item, query, seen));
  }

  return Object.values(value).some((item) => matchesQuery(item, query, seen));
};

export const filterRows = <T extends object>(rows: T[], searchText: string): T[] => {
  if (!searchText) {
    return rows;
  }

  const query = searchText.toLowerCase();
  return rows.filter((row) => matchesQuery(row, query, new WeakSet()));
};
