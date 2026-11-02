import { Link as RouterLink } from 'react-router-dom';
// @mui
import { Box, BoxProps } from '@mui/material';

// ----------------------------------------------------------------------

interface Props extends BoxProps {
  disabledLink?: boolean;
}

export default function Logo({ disabledLink = false, sx }: Props) {
  const logo = (
    <Box sx={{ width: 50, height: 50, display: 'flex', alignItems: 'center', ...sx }}>
      <img
        src="/images/logo-small.webp"
        alt="Tools 4 Schools logo"
        width={160}
        height={152}
        style={{ width: '100%', height: 'auto', objectFit: 'contain' }}
      />
    </Box>
  );

  if (disabledLink) {
    return <>{logo}</>;
  }

  return <RouterLink to="/">{logo}</RouterLink>;
}
