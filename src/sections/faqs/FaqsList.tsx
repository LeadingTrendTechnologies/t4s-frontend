// @mui
import { Accordion, Typography, AccordionSummary, AccordionDetails } from '@mui/material';
import { getSchools } from 'src/api/schools';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
// components
import Iconify from '../../components/Iconify';

// ----------------------------------------------------------------------
const items: string[] = [
  'Pencils (#2)',
  'Colored Pencils',
  'Erasers (bar & pencil top)',
  'Notebook Paper (loose leaf)',
  'Spiral Notebooks',
  'Rulers',
  'Scissors (student & adult)',
  'Crayons',
  'Dry Erase Markers',
  'Folders',
  'Markers',
  'Post It Notes',
  'Kleenex',
  'Calculators',
  'Rubber Bands',
  'Tape (sctoch & masking)',
  'Highlighters',
  'Glue Sticks',
  "Elmer's Glue (in bottles)",
  'Ziplock Bags (all sizes)',
];

export default function FaqsList() {
  const { data } = useGetData(QueryKey.schools, getSchools);
  const questions = [
    {
      id: 'question1',
      heading: 'What is Tools-4-Schools?',
      details: [
        'Started in 2002 by club member Dick Barnes',
        'Program provides free supplies to teachers throughout the school year',
        'Lesson personal financial burden on teachers',
        'A501C (3) program',
      ],
    },
    {
      id: 'question2',
      heading: 'Where do we get our supplies?',
      details: [
        'Donation from members',
        'Purchases from community and local businesses',
        'Individual donations',
      ],
    },
    {
      id: 'question3',
      heading: 'What can you do to help?',
      details: ['Continue support through donations', 'Financial support'],
    },
    {
      id: 'question4',
      heading: 'What supplies are best to donate?',
      details: items.sort(),
    },
    {
      id: 'question5',
      heading: 'What schools do you provide supplies to?',
      details: data || [],
    },
    {
      id: 'question5',
      heading: "What if you don't carry an item I need in the class?",
      details: [
        'We will try our best to honor every request we can fulfill, if you are looking for a specific item, head over to the contact us page and let us know!',
      ],
    },
  ];
  return (
    <>
      {questions.map((accordion) => (
        <Accordion key={accordion.id}>
          <AccordionSummary
            expandIcon={<Iconify icon={'eva:arrow-ios-downward-fill'} width={20} height={20} />}
          >
            <Typography variant="subtitle1">{accordion.heading}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <ul style={{ padding: '1rem' }}>
              {accordion.details.map((item: string) => (
                <li key={item}>
                  <Typography>{item}</Typography>
                </li>
              ))}
            </ul>
          </AccordionDetails>
        </Accordion>
      ))}
    </>
  );
}
