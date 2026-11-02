import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useRef } from 'react';
import { ModifyType, ResponsiveTableProps, Row } from 'src/@types/table';
import { DesktopTable } from './DesktopTable';
import { MobileTable } from './MobileTable';
import ScrollToTableTop from './ScrollToTableTop';

export function ResponsiveTable<T extends Row = Row>(props: ResponsiveTableProps<T>) {
  const { onModify } = props;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));
  const tableRef = useRef<HTMLDivElement>(null);

  const onModifyItem = (modifyType: ModifyType, row: T) => {
    onModify && onModify(modifyType, row);
  };

  return (
    <Box ref={tableRef} sx={{ scrollMarginTop: '112px' }}>
      {isMobile ? (
        <MobileTable {...props} onModify={onModifyItem} />
      ) : (
        <DesktopTable {...props} onModify={onModifyItem} />
      )}
      <ScrollToTableTop tableRef={tableRef} />
    </Box>
  );
}
