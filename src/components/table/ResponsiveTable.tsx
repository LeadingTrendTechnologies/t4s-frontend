import { useMediaQuery, useTheme } from '@mui/material';
import { ModifyType, ResponsiveTableProps, Row } from 'src/@types/table';
import { DesktopTable } from './DesktopTable';
import { MobileTable } from './MobileTable';

export function ResponsiveTable<T extends Row = Row>(props: ResponsiveTableProps<T>) {
  const { onModify } = props;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  const onModifyItem = (modifyType: ModifyType, row: T) => {
    onModify && onModify(modifyType, row);
  };

  return isMobile ? (
    <MobileTable {...props} onModify={onModifyItem} />
  ) : (
    <DesktopTable {...props} onModify={onModifyItem} />
  );
}
