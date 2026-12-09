import 'temporal-polyfill/global';
import FullCalendar, { CalendarRef, EventClickInfo, EventDropInfo } from '@fullcalendar/react';
import { Card, Container, Stack, StackProps, styled } from '@mui/material';
import React, { FC, useEffect, useRef, useState } from 'react';
import { CalendarView, Event } from 'src/@types/calendar';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import { useNavigate } from 'react-router';
import { PATH_DASHBOARD, PATH_PAGE } from 'src/routes/paths';
import CalendarStyle from './CalendarStyle';
import CalendarToolbar from './CalendarToolbar';
import { Status } from 'src/components/RenderComponent';

interface DesktopCalendarProps {
  events: Event[];
  isAdmin?: boolean;
  status: Status;
}

interface CalendarEvent extends Event {
  title: string;
}

const ContentStyle = styled((props: StackProps) => <Stack spacing={5} {...props} />)(
  ({ theme }) => ({
    zIndex: 10,
    margin: 'auto',
    textAlign: 'center',
    position: 'relative',
    paddingBottom: theme.spacing(5),
  })
);

export const DesktopCalendar: FC<DesktopCalendarProps> = (props) => {
  const { events, isAdmin = false } = props;

  const navigate = useNavigate();

  const [date, setDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>('dayGridMonth');
  const [eventList, setEventList] = useState<CalendarEvent[]>([]);

  const calendarRef = useRef<CalendarRef>(null);

  const handleClickToday = () => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.today();
      setDate(calendarApi.getDate());
    }
  };

  const handleChangeView = (newView: CalendarView) => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.changeView(newView);
      setView(newView);
    }
  };

  const handleClickDatePrev = () => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.prev();
      setDate(calendarApi.getDate());
    }
  };

  const handleClickDateNext = () => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.next();
      setDate(calendarApi.getDate());
    }
  };

  const handleDrop = (arg: EventDropInfo) => {
    //gets the old data
    // console.log(arg.event.start?.toISOString());
    // // gets the date moved too
    // console.log({
    //   start: arg.event.start,
    //   end: arg.event.end,
    //   ...arg.event._def.extendedProps,
    // });
  };

  const handleSelectEvent = (arg: EventClickInfo) => {
    const eventId = arg.event.extendedProps._id;
    if (!isAdmin) {
      navigate(`${PATH_PAGE.reserve}/${eventId}`, { replace: true });
    } else {
      navigate(`${PATH_DASHBOARD.calendar.event}/${eventId}`, {
        replace: true,
      });
    }
  };

  useEffect(() => {
    const formattedList: CalendarEvent[] = events.map((event) => ({
      ...event,
      title: event.name,
    }));
    setEventList(formattedList);
  }, [events]);

  return (
    <Container>
      <ContentStyle>
        <Card>
          <CalendarStyle>
            <CalendarToolbar
              date={date}
              view={view}
              onNextDate={handleClickDateNext}
              onPrevDate={handleClickDatePrev}
              onToday={handleClickToday}
              onChangeView={handleChangeView}
            />
            <FullCalendar
              weekends
              // droppable
              selectable
              events={eventList}
              ref={calendarRef}
              rerenderDelay={10}
              initialDate={date}
              initialView={view}
              dayMaxEventRows={3}
              eventDisplay="block"
              headerToolbar={false}
              allDayMaintainDuration
              eventResizableFromStart
              // select={handleSelectRange}
              eventDrop={handleDrop}
              eventClick={handleSelectEvent}
              // eventResize={handleResizeEvent}
              height={720}
              plugins={[dayGridPlugin, interactionPlugin]}
            />
          </CalendarStyle>
        </Card>
      </ContentStyle>
    </Container>
  );
};
