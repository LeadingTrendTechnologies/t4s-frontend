import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

// ----------------------------------------------------------------------

const PRESET_ROWS_PER_PAGE = [10, 30];
const TABLE_PREFS_PREFIX = 'table-prefs:';

type StoredRowsPerPage = number | 'all';

type StoredTablePrefs = {
  rowsPerPage?: StoredRowsPerPage;
  order?: 'asc' | 'desc';
  orderBy?: string;
  page?: number;
};

function readTablePrefs(key: string): StoredTablePrefs {
  if (typeof sessionStorage === 'undefined') {
    return {};
  }

  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw) as StoredTablePrefs;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeTablePrefs(key: string, partial: StoredTablePrefs) {
  if (typeof sessionStorage === 'undefined') {
    return;
  }

  sessionStorage.setItem(key, JSON.stringify({ ...readTablePrefs(key), ...partial }));
}

export type Props = {
  defaultDense?: boolean;
  defaultOrder?: 'asc' | 'desc';
  defaultOrderBy?: string;
  defaultSelected?: string[];
  defaultRowsPerPage?: number;
  defaultCurrentPage?: number;
  rowCount?: number;
};

export default function useTable(props?: Props) {
  const { pathname } = useLocation();
  const prefsKey = `${TABLE_PREFS_PREFIX}${pathname}`;

  const [dense, setDense] = useState(props?.defaultDense || false);

  const [orderBy, setOrderBy] = useState(() => {
    const storedOrderBy = readTablePrefs(prefsKey).orderBy;
    return storedOrderBy || props?.defaultOrderBy || 'name';
  });

  const [order, setOrder] = useState<'asc' | 'desc'>(() => {
    const storedOrder = readTablePrefs(prefsKey).order;
    return storedOrder === 'asc' || storedOrder === 'desc'
      ? storedOrder
      : props?.defaultOrder || 'asc';
  });

  const [page, setPage] = useState(() => {
    const storedPage = readTablePrefs(prefsKey).page;
    if (typeof storedPage === 'number' && storedPage >= 0) {
      return storedPage;
    }
    return props?.defaultCurrentPage || 0;
  });

  const [showAll, setShowAll] = useState(() => readTablePrefs(prefsKey).rowsPerPage === 'all');

  const [rowsPerPagePreference, setRowsPerPagePreference] = useState(() => {
    const storedRowsPerPage = readTablePrefs(prefsKey).rowsPerPage;
    if (typeof storedRowsPerPage === 'number' && storedRowsPerPage > 0) {
      return storedRowsPerPage;
    }
    return props?.defaultRowsPerPage || 10;
  });

  const rowCount = props?.rowCount ?? 0;
  const rowsPerPage = showAll && rowCount > 0 ? rowCount : rowsPerPagePreference;

  const [selected, setSelected] = useState<string[]>(props?.defaultSelected || []);

  const onSort = (id: string) => {
    const isAsc = orderBy === id && order === 'asc';
    if (id !== '') {
      const nextOrder = isAsc ? 'desc' : 'asc';
      setOrder(nextOrder);
      setOrderBy(id);
      writeTablePrefs(prefsKey, { order: nextOrder, orderBy: id });
    }
  };

  const onSelectRow = (id: string) => {
    const selectedIndex = selected.indexOf(id);

    let newSelected: string[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  const onSelectAllRows = (checked: boolean, newSelecteds: string[]) => {
    if (checked) {
      setSelected(newSelecteds);
      return;
    }
    setSelected([]);
  };

  const onChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
    writeTablePrefs(prefsKey, { page: newPage });
  };

  const onChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value, 10);
    const next = Number.isNaN(value) || value <= 0 ? rowsPerPagePreference : value;
    const isAll = rowCount > 0 && next === rowCount && !PRESET_ROWS_PER_PAGE.includes(next);

    setShowAll(isAll);
    setRowsPerPagePreference(next);
    setPage(0);
    writeTablePrefs(prefsKey, { rowsPerPage: isAll ? 'all' : next, page: 0 });
  };

  useEffect(() => {
    if (rowCount <= 0 || rowsPerPage <= 0) {
      return;
    }

    const maxPage = Math.max(0, Math.ceil(rowCount / rowsPerPage) - 1);
    if (page > maxPage) {
      setPage(maxPage);
      writeTablePrefs(prefsKey, { page: maxPage });
    }
  }, [page, prefsKey, rowCount, rowsPerPage]);

  const onChangeDense = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDense(event.target.checked);
  };

  return {
    dense,
    order,
    page,
    setPage,
    orderBy,
    rowsPerPage,
    //
    selected,
    setSelected,
    onSelectRow,
    onSelectAllRows,
    //
    onSort,
    onChangePage,
    onChangeDense,
    onChangeRowsPerPage,
  };
}

// ----------------------------------------------------------------------

const CLOCK_TIME = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?$/i;

function clockTimeToSeconds(value: unknown): number | null {
  if (typeof value !== 'string') {
    return null;
  }

  const match = value.trim().match(CLOCK_TIME);
  if (!match) {
    return null;
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] ? Number(match[3]) : 0;
  const meridiem = match[4]?.replace(/\./g, '').toLowerCase();

  if (minutes > 59 || seconds > 59) {
    return null;
  }

  if (meridiem === 'am' || meridiem === 'pm') {
    if (hours < 1 || hours > 12) {
      return null;
    }
    hours = meridiem === 'am' ? (hours === 12 ? 0 : hours) : hours === 12 ? 12 : hours + 12;
  } else if (hours > 23) {
    return null;
  }

  return hours * 3600 + minutes * 60 + seconds;
}

export function descendingComparator<T>(a: T, b: T, orderBy: keyof T) {
  const aField = a[orderBy];
  const bField = b[orderBy];
  const aTime = clockTimeToSeconds(aField);
  const bTime = clockTimeToSeconds(bField);

  if (aTime !== null && bTime !== null) {
    if (bTime < aTime) {
      return -1;
    }
    if (bTime > aTime) {
      return 1;
    }
    return 0;
  }

  const aValue = Array.isArray(aField) ? aField.join(', ') : aField;
  const bValue = Array.isArray(bField) ? bField.join(', ') : bField;

  if (typeof aValue === 'string' && typeof bValue === 'string') {
    return bValue.localeCompare(aValue, undefined, { sensitivity: 'base', numeric: true });
  }

  if (bValue < aValue) {
    return -1;
  }
  if (bValue > aValue) {
    return 1;
  }
  return 0;
}

export function getComparator<Key extends keyof any>(
  order: 'asc' | 'desc',
  orderBy: Key
): (a: { [key in Key]: number | string }, b: { [key in Key]: number | string }) => number {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}
