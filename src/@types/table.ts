import { ReactElement, ReactNode } from 'react';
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
  value?: (row: T) => ReactNode;
  disableSort?: boolean;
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
  rowActions?: (row: T) => { canEdit?: boolean; canDelete?: boolean };
  CustomMobileRow?: (props: { row: T }) => ReactElement;
  storageKey?: string;
}

export interface TableProps<T extends Row = Row> extends ResponsiveTableProps<T> {}
