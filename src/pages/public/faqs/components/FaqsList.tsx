import { Accordion, Typography, AccordionSummary, AccordionDetails, Stack } from '@mui/material';
import { getSchoolsNames } from 'src/api/schools';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import Iconify from '../../../../components/Iconify';
import appIcons from '../../../../appIcons';
import { MotionViewport, varFade } from 'src/components/animate';
import { m } from 'framer-motion';
import { useGetFaq } from '../hooks/useGetFaq';

export default function FaqsList() {
  const { data: schools = [] } = useGetData<string[]>(QueryKey.schools, getSchoolsNames);
  const questions = useGetFaq(schools);
  return (
    <Stack component={MotionViewport} spacing={5}>
      <m.div variants={varFade().inUp}>
        {questions.map((accordion) => (
          <Accordion key={accordion.id}>
            <AccordionSummary
              expandIcon={<Iconify icon={appIcons.arrow.empty.down} width={20} height={20} />}
            >
              <Typography variant="subtitle1">{accordion.heading}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <ul style={{ padding: '1rem', paddingTop: '0' }}>
                {accordion.details.map((item: string) => (
                  <li key={item}>
                    <Typography>{item}</Typography>
                  </li>
                ))}
              </ul>
            </AccordionDetails>
          </Accordion>
        ))}
      </m.div>
    </Stack>
  );
}
