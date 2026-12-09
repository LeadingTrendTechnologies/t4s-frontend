import { Grid, styled } from '@mui/material';
import React, { FC, useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import { Event } from 'src/@types/calendar';
import Iconify from '../../../../components/Iconify';
import { MobileEventList } from './MobileEventList';
import appIcons from '../../../../appIcons';
import { Status } from 'src/components/RenderComponent';

interface MobileCalendarProps {
  events: Event[];
  isAdmin?: boolean;
  status: Status;
}

const DotContainer = styled('div')({
  width: '100%',
  height: '100%',
  display: 'flex',
  justifyContent: 'center',
});

const Dot = styled('div')(({ theme }) => ({
  width: '8px',
  height: '8px',
  background: theme.palette.primary.main,
  borderRadius: '50%',
}));

const StyledCalendar = styled(Calendar)(({ theme }) => ({
  '&.react-calendar': {
    width: '100%',
    boxShadow:
      '0 3px 1px -2px rgb(0 0 0 / 20%), 0 2px 2px 0 rgb(0 0 0 / 14%), 0 1px 5px 0 rgb(0 0 0 / 12%)',
    border: 'none',
  },
  '.react-calendar__tile--active': {
    background: `${theme.palette.secondary.main} !important`,
    color: 'white !important',
  },
  '.react-calendar__tile--active:enabled:hover, .react-calendar__tile--active:enabled:focus': {
    background: theme.palette.secondary.main,
    color: 'white !important',
  },
  '.react-calendar__tile--now': {
    background: 'initial',
    border: `1px solid ${theme.palette.secondary.main}`,
  },
  '.react-calendar__tile--now:enabled:hover': {
    background: 'initial',
    border: `1px solid ${theme.palette.secondary.main}`,
  },
  '.react-calendar__navigation__label__labelText': {
    fontSize: '1.25rem',
    color: 'black',
  },
  '.react-calendar__tile': {
    color: 'black',
    fontSize: '0.75rem',
    borderRadius: '20%',
  },
}));

export const getEventAtDate = (firstDate: Date, events: Event[]) =>
  events.filter((event) => {
    const convertedDate = new Date(event.start);
    return (
      firstDate.getDate() === convertedDate.getDate() &&
      firstDate.getMonth() === convertedDate.getMonth() &&
      firstDate.getFullYear() === convertedDate.getFullYear()
    );
  });

export const MobileCalendar: FC<MobileCalendarProps> = (props) => {
  const { events, isAdmin = false } = props;

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const [eventsList, setEventsList] = useState<Event[]>([]);

  useEffect(() => {
    const datesFound = getEventAtDate(selectedDate, events);
    setEventsList(datesFound);
  }, [selectedDate, events]);

  return (
    <Grid>
      <Grid sx={{ p: 2 }}>
        <StyledCalendar
          tileContent={({ activeStartDate, date, view }) => {
            const datesFound = getEventAtDate(date, events);

            return datesFound.length > 0 ? (
              <>
                <br />
                <DotContainer>
                  <Dot />
                </DotContainer>
              </>
            ) : null;
          }}
          calendarType="gregory"
          onChange={(value) => {
            if (value instanceof Date) {
              setSelectedDate(value);
            }
          }}
          value={selectedDate}
          prevLabel={
            <Iconify icon={appIcons.arrow.empty.left} color="black" width={25} height={25} />
          }
          nextLabel={
            <Iconify icon={appIcons.arrow.empty.right} color="black" width={25} height={25} />
          }
          prev2Label={null}
          next2Label={null}
        />
      </Grid>
      <hr
        style={{
          border: '0',
          height: '0',
          borderTop: '2px solid rgba(0, 0, 0, 0.1)',
          borderBottom: '2px solid rgba(255, 255, 255, 0.3)',
        }}
      />
      <MobileEventList eventsList={eventsList} isAdmin={isAdmin} />
    </Grid>
  );
};
