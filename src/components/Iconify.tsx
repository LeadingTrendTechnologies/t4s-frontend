// icons
import { Icon, IconifyIcon } from '@iconify/react';
// @mui
import { Box, BoxProps, SxProps } from '@mui/material';

// ----------------------------------------------------------------------

interface Props extends BoxProps {
  sx?: SxProps;
  icon: IconifyIcon | string;
  rotate?: number;
  width?: number | string;
  height?: number | string;
  color?: string;
}

export default function Iconify({ icon, sx, rotate, width, height, color, ...other }: Props) {
  return (
    <Box component={Icon} icon={icon} rotate={rotate} sx={{ width, height, color, ...sx }} {...other} />
  );
}
