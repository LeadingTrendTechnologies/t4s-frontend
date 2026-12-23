import { Tooltip } from '@mui/material';
import { FC } from 'react';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';

interface ContactStatusIconProps {
  read: boolean;
}

export const ContactStatusIcon: FC<ContactStatusIconProps> = ({ read }) => {
  const label = read ? 'Read' : 'Unread';

  return (
    <Tooltip title={label}>
      <span aria-label={label} role="img" style={{ display: 'inline-flex' }}>
        <Iconify
          icon={read ? appIcons.emailOpen : appIcons.emailFill}
          width={22}
          height={22}
          sx={{ color: read ? 'text.secondary' : 'primary.main' }}
        />
      </span>
    </Tooltip>
  );
};
