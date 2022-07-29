export enum ModifyType {
  Edit,
  Delete,
}

export interface Column {
  name: string;
  key: string;
}

export interface Row {
  [key: string]: any;
}

export interface EditProps {
  item: Row;
  onModify: (arg0: ModifyType, arg1: Row) => void;
}

export interface ResponsiveTableProps {
  columns: Column[];
  rows: Row[];
  isLoading: boolean;
  isEditable?: boolean;
  onModify?: (arg0: ModifyType, arg1: Row) => void;
  defaultOrderBy?: string;
}

export interface TableProps extends ResponsiveTableProps {
  openMenu: HTMLElement | null;
  setOpenMenuActions: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
}
