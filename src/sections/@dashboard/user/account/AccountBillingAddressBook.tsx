// @mui
import { Box, Card, Button, Typography, Stack, Paper } from '@mui/material';
// @types
import { UserAddressBook } from '../../../../@types/user';
// components
import Iconify from '../../../../components/Iconify';
import appIcons from "../../../../appIcons";

// ----------------------------------------------------------------------

type Props = {
  addressBook: UserAddressBook[];
};

export default function AccountBillingAddressBook({ addressBook }: Props) {
  return (
    <Card sx={{ p: 3 }}>
      <Stack spacing={3} alignItems="flex-start">
        <Typography variant="overline" sx={{ color: 'text.secondary' }}>
          Billing Info
        </Typography>

        {addressBook.map((address) => (
          <Paper
            key={address.id}
            sx={{
              p: 3,
              width: 1,
              bgcolor: 'background.neutral',
            }}
          >
            <Typography variant="subtitle1" gutterBottom>
              {address.name}
            </Typography>

            <Typography variant="body2" gutterBottom>
              <Typography variant="body2" component="span" sx={{ color: 'text.secondary' }}>
                Address: &nbsp;
              </Typography>
              {`${address.street}, ${address.city}, ${address.state}, ${address.country} ${address.zipCode}`}
            </Typography>

            <Typography variant="body2" gutterBottom>
              <Typography variant="body2" component="span" sx={{ color: 'text.secondary' }}>
                Phone: &nbsp;
              </Typography>
              {address.phone}
            </Typography>

            <Box sx={{ mt: 1 }}>
              <Button
                color="error"
                size="small"
                startIcon={<Iconify icon={appIcons.trash} />}
                onClick={() => {}}
                sx={{ mr: 1 }}
              >
                Delete
              </Button>
              <Button
                size="small"
                startIcon={<Iconify icon={appIcons.editPencil} />}
                onClick={() => {}}
              >
                Edit
              </Button>
            </Box>
          </Paper>
        ))}

        <Button size="small" startIcon={<Iconify icon={appIcons.plus} />}>
          Add new address
        </Button>
      </Stack>
    </Card>
  );
}
