import { styled } from '@mui/material/styles';
import { Stack, Button, Typography, IconButton } from '@mui/material';
import { fDate } from 'src/utils/formatTime';
import useResponsive from 'src/hooks/useResponsive';
import { CalendarView } from 'src/@types/calendar';
import Iconify from 'src/components/Iconify';
import appIcons from 'src/appIcons';

const RootStyle = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  flexDirection: 'column',
  padding: theme.spacing(2.5),
  [theme.breakpoints.up('sm')]: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
}));

type Props = {
  date: Date;
  view: CalendarView;
  onToday: VoidFunction;
  onNextDate: VoidFunction;
  onPrevDate: VoidFunction;
  onChangeView: (newView: CalendarView) => void;
};

export default function CalendarToolbar({ date, onToday, onNextDate, onPrevDate }: Props) {
  const isDesktop = useResponsive('up', 'sm');

  return (
    <RootStyle>
      {isDesktop && <Stack direction="row" spacing={0.5} />}

      <Stack
        direction="row"
        spacing={2}
        sx={{
          alignItems: "center",
          ml: 7
        }}>
        <IconButton onClick={onPrevDate}>
          <Iconify icon={appIcons.arrow.empty.left} width={20} height={20} />
        </IconButton>

        <Typography variant="h5">{fDate(date)}</Typography>

        <IconButton onClick={onNextDate}>
          <Iconify icon={appIcons.arrow.empty.right} width={20} height={20} />
        </IconButton>
      </Stack>

      {isDesktop && (
        <Button size="small" color="error" variant="contained" onClick={onToday}>
          Today
        </Button>
      )}
    </RootStyle>
  );
}
