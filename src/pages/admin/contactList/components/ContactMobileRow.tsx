import { Grid, TableRow, Typography } from '@mui/material';
import { FC } from 'react';
import { ModifyType } from 'src/@types/table';
import { ContactListItem } from 'src/api/contacts';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import { fDateTime } from 'src/utils/formatTime';
import { ContactStatusIcon } from './ContactStatusIcon';

interface ContactMobileRowProps {
  contact: ContactListItem;
  onModify?: (modifyType: ModifyType, row: ContactListItem) => void;
}

export const ContactMobileRow: FC<ContactMobileRowProps> = ({ contact, onModify }) => (
  <TableRow
    sx={{
      borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
    }}
    onClick={() => onModify?.(ModifyType.Edit, contact)}
  >
    <Grid
      container
      wrap="nowrap"
      sx={{
        justifyContent: 'space-between',
        alignItems: 'center',
        p: 3,
      }}
    >
      <Grid>
        <Typography variant={contact.read ? 'subtitle1' : 'h6'} sx={{ mr: 2 }}>
          {contact.name}
        </Typography>
        <Typography variant="subtitle2">{contact.email}</Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
        >
          <ContactStatusIcon read={contact.read} />
          {fDateTime(contact.createdAt)}
        </Typography>
      </Grid>
      <Grid>
        <Iconify icon={appIcons.arrow.full.right} width={20} height={20} />
      </Grid>
    </Grid>
  </TableRow>
);
