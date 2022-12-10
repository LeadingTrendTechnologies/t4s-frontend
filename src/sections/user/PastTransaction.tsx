import { Accordion, AccordionSummary, Typography, AccordionDetails } from '@mui/material';
import React from 'react';
import Iconify from 'src/components/Iconify';

export const PastTransaction = () => {
  return (
    <Accordion style={{ border: '1px solid rgba(0, 0, 0, 0.1)', backgroundColor: 'white' }}>
      <AccordionSummary
        expandIcon={<Iconify icon={'eva:arrow-ios-downward-fill'} width={20} height={20} />}
      >
        <Typography>Accordion 1</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Typography>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse malesuada lacus ex,
          sit amet blandit leo lobortis eget.
        </Typography>
      </AccordionDetails>
    </Accordion>
  );
};
