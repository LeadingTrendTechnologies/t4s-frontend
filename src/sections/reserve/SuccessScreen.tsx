import { Grid, Typography } from '@mui/material';
import React from 'react';
import SuccessPng from 'src/assets/success.png';

export const SuccessScreen = () => {
  return (
    <Grid container flexDirection="column" alignItems="center" alignContent="center">
      <Grid>
        <img src={SuccessPng} height={150} />
      </Grid>

      <Typography sx={{ mt: 2 }} variant="h3">
        Your spot has been reserved!
      </Typography>
      <Typography sx={{ mt: 1 }} textAlign="center" variant="h6">
        An email has been sent to provide details about the event. <br /> We can't wait to see you
        there!
      </Typography>
    </Grid>
  );
};
