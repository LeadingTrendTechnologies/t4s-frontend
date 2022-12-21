// @mui
import { Grid, Button, Divider, Typography } from '@mui/material';
// components
import Iconify from '../../components/Iconify';
import appIcons from "../../appIcons";

// ----------------------------------------------------------------------

export default function AuthFirebaseSocial() {
  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs>
          <Button fullWidth size="large" color="inherit" variant="outlined">
            <Iconify icon={appIcons.socialMedia.google.letter} color="#DF3E30" width={24} height={24} />
          </Button>
        </Grid>

        <Grid item xs>
          <Button fullWidth size="large" color="inherit" variant="outlined">
            <Iconify icon={appIcons.socialMedia.facebook.letter} color="#1877F2" width={24} height={24} />
          </Button>
        </Grid>

        <Grid item xs>
          <Button fullWidth size="large" color="inherit" variant="outlined">
            <Iconify icon={appIcons.socialMedia.twitter.logo} color="#1C9CEA" width={24} height={24} />
          </Button>
        </Grid>
      </Grid>

      <Divider sx={{ my: 3 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          OR
        </Typography>
      </Divider>
    </>
  );
}
