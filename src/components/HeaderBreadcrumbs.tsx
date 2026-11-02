import { ReactNode } from 'react';
import isString from 'lodash/isString';
// @mui
import { Box, Typography, Link } from '@mui/material';
//
import Breadcrumbs, { Props as BreadcrumbsProps } from './Breadcrumbs';
import useResponsive from 'src/hooks/useResponsive';
import usePermissions from 'src/hooks/usePermissions';

// ----------------------------------------------------------------------

interface Props extends BreadcrumbsProps {
  action?: ReactNode;
  heading: string;
  moreLink?: string | string[];
}

export default function HeaderBreadcrumbs({
  links,
  action,
  heading,
  moreLink = '' || [],
  sx,
  ...other
}: Props) {
  const isMobile = useResponsive('down', 'sm');
  const { isDirector } = usePermissions();

  return (
    <Box sx={{ mb: 5, ...sx }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ flexGrow: 1, mr: 3 }}>
          <Typography variant="h4" gutterBottom>
            {heading}
          </Typography>
          {!isDirector && <Breadcrumbs links={links} {...other} />}
        </Box>
        {isMobile && <br />}

        {action && <Box sx={{ flexShrink: 0, mt: isMobile ? 2 : 0 }}>{action}</Box>}
      </Box>

      <Box sx={{ mt: 2 }}>
        {isString(moreLink) ? (
          <Link href={moreLink} target="_blank" rel="noopener" variant="body2">
            {moreLink}
          </Link>
        ) : (
          moreLink.map((href) => (
            <Link
              noWrap
              key={href}
              href={href}
              variant="body2"
              target="_blank"
              rel="noopener"
              sx={{ display: 'table' }}
            >
              {href}
            </Link>
          ))
        )}
      </Box>
    </Box>
  );
}
