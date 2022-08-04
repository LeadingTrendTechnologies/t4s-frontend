// icons
import { Icon, IconifyIcon } from '@iconify/react';
// @mui
import { Box, BoxProps, SxProps } from '@mui/material';

// ----------------------------------------------------------------------

interface Props extends BoxProps {
  sx?: SxProps;
  icon: IconifyIcon | string;
  rotate?: number;
}

export default function Iconify({ icon, sx, rotate, ...other }: Props) {
  return <Box component={Icon} icon={icon} rotate={rotate} sx={{ ...sx }} {...other} />;
}
