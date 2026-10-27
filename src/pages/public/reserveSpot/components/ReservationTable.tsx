import styled from '@emotion/styled';
import {
  StackProps,
  Container,
  Card,
  useMediaQuery,
  useTheme,
  Stack,
  Grid,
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

  const rows = useMemo(() => {
    if (searchText) {
      return props.rows.filter((row: EventReservation) => {
        const rowValues = Object.values(row);
        for (let index = 0; index < rowValues.length; index++) {
          if (JSON.stringify(rowValues[index]).toLowerCase().includes(searchText.toLowerCase())) {
            return true;
          }
        }

        return false;
      });
    } else {
      return props.rows;
    }
  }, [searchText, props.rows]);

  return (
    <Container disableGutters={isMobile}>
      <ContentStyle>
        <Card variant="outlined" sx={{ borderRadius: isMobile ? 0 : '6px' }}>
          <Grid
            container
            sx={{
              mt: 3,
              px: 3,
              pb: 3,
              borderBottom: isMobile ? 'thin solid rgba(0, 0, 0, 0.12)' : '',
            }}
            justifyContent="flex-start"
          >
            {!props.isLoading ? (
              <Grid container justifyContent="space-between">
                <TextField
                  fullWidth={isMobile}
                  label="Search"
                  sx={{ width: isMobile ? '100%' : '400px' }}
                  onChange={(e) => setSearchText(e.target.value)}
                  value={searchText}
                  InputProps={{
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
                  }}
                />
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
                      sx={{ width: isMobile ? '100%' : '400px', mt: isMobile ? 3 : 0 }}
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
                    <Grid item style={{ display: 'flex', alignItems: 'center' }} sx={{ mt: isMobile ? 2 : 0 }}>
                      <Typography variant="h5">
                        No Upcoming Events
                      </Typography>
                    </Grid>
                  )}
                </Tooltip>
              </Grid>
            ) : (
              <Grid container justifyContent="space-between">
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
                  sx={{ borderRadius: '6px', mt: isMobile ? 3 : 0 }}
                />
              </Grid>
            )}
          </Grid>

          <ResponsiveTable<EventReservation> {...props} rows={rows} />
        </Card>
      </ContentStyle>
    </Container>
  );
};
