import { Status } from '../components/RenderComponent';

export enum ModifyType {
  Edit,
  Delete,
}

export interface Row {
  [key: string]: any;
}

export interface Column<T extends Row = Row> {
  name: string;
  key?: string;
  value?: (row: T) => string;
}

export interface EditProps<T extends Row = Row> {
  item: T;
  onModify: (arg0: ModifyType, arg1: T) => void;
}

export interface ResponsiveTableProps<T extends Row = Row> {
  columns: Column<T>[];
  rows: T[];
  isLoading: boolean;
  status: Status;
  isEditable?: boolean;
  onModify?: (arg0: ModifyType, arg1: T) => void;
  defaultOrderBy?: string;
  defaultOrder?: 'asc' | 'desc';
  deleteOnly?: boolean;
  canDelete?: boolean;
  CustomMobileRow?: (props: { row: T }) => JSX.Element;
  storageKey?: string;
}

export interface TableProps<T extends Row = Row> extends ResponsiveTableProps<T> {}
