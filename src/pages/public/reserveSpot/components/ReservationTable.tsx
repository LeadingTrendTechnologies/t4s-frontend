import styled from '@emotion/styled';
import {
  Box,
  StackProps,
  Container,
  Card,
  useMediaQuery,
  useTheme,
  Stack,
  InputAdornment,
  Skeleton,
  TextField,
  Typography,
  MenuItem,
  Tooltip,
} from '@mui/material';
import { FC, useMemo, useState } from 'react';
import { Event, EventReservation } from 'src/@types/calendar';
import { ResponsiveTableProps } from 'src/@types/table';
import { ResponsiveTable } from 'src/components/table/ResponsiveTable';
import { Icon } from '@iconify/react';
import { filterRows } from 'src/utils/filterRows';

const ContentStyle = styled((props: StackProps) => <Stack spacing={5} {...props} />)(
  ({ theme }) => ({
    zIndex: 10,
    margin: 'auto',
    position: 'relative',
  })
);

interface ReservationTableProps extends ResponsiveTableProps<EventReservation> {
  events: Event[];
  selectedEvent: string;
  updateSelectedEvent: (eventId: string) => void;
}

export const ReservationTable: FC<ReservationTableProps> = (props) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  const [searchText, setSearchText] = useState<string>('');

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    props.updateSelectedEvent(event.target.value);
  };

  const rows = useMemo(() => filterRows(props.rows, searchText), [searchText, props.rows]);

  return (
    <Container disableGutters={isMobile}>
      <ContentStyle>
        <Card variant="outlined" sx={{ borderRadius: isMobile ? 0 : '6px' }}>
          <Box
            sx={{
              mt: 3,
              px: 3,
              pb: 3,
              borderBottom: isMobile ? 'thin solid rgba(0, 0, 0, 0.12)' : '',
            }}
          >
            {!props.isLoading ? (
              <Stack
                direction={isMobile ? 'column' : 'row'}
                spacing={2}
                sx={{
                  justifyContent: props.rows.length > 0 ? 'space-between' : 'flex-end',
                  alignItems: isMobile ? 'stretch' : 'center',
                  width: '100%',
                }}
              >
                {props.rows.length > 0 && (
                <TextField
                  fullWidth={isMobile}
                  label="Search"
                  sx={{ width: isMobile ? '100%' : '400px' }}
                  onChange={(e) => setSearchText(e.target.value)}
                  value={searchText}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          {searchText && (
                            <Icon
                              icon="bi:x-lg"
                              width={20}
                              style={{ marginRight: '0.5rem' }}
                              onClick={() => setSearchText('')}
                            />
                          )}
                          <Icon icon="ant-design:search-outlined" width={25} />
                        </InputAdornment>
                      ),
                    }
                  }}
                />
                )}
                <Tooltip
                  title="No Upcoming Events"
                  disableHoverListener={!!props.events}
                  disableTouchListener={!!props.events}
                  disableInteractive={!!props.events}
                  disableFocusListener={!!props.events}
                >
                  {props.events.length ? (
                    <TextField
                      value={props.selectedEvent}
                      select
                      sx={{ width: isMobile ? '100%' : '400px' }}
                      onChange={handleChange}
                      disabled={!props.events}
                    >
                      {props.events.map((event: Event) => (
                        <MenuItem key={event._id} value={event._id}>
                          {new Date(event.start).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </MenuItem>
                      ))}
                    </TextField>
                  ) : (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="h5">No Upcoming Events</Typography>
                    </Box>
                  )}
                </Tooltip>
              </Stack>
            ) : (
              <Stack
                direction={isMobile ? 'column' : 'row'}
                spacing={2}
                sx={{ justifyContent: 'space-between', width: '100%' }}
              >
                <Skeleton
                  animation="pulse"
                  variant="rectangular"
                  width={isMobile ? '100%' : '400px'}
                  height={55}
                  sx={{ borderRadius: '6px' }}
                />
                <Skeleton
                  animation="pulse"
                  variant="rectangular"
                  width={isMobile ? '100%' : '400px'}
                  height={55}
                  sx={{ borderRadius: '6px' }}
                />
              </Stack>
            )}
          </Box>

          <ResponsiveTable<EventReservation> {...props} rows={rows} />
        </Card>
      </ContentStyle>
    </Container>
  );
};
