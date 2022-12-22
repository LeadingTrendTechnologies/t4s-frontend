// @mui
import { Box, Card, CardHeader, Grid, TextField } from '@mui/material';
import Iconify from 'src/components/Iconify';
import { DesktopDatePicker, LoadingButton } from '@mui/lab';
import { useEffect, useState } from 'react';
import download from 'downloadjs';
import { useSnackbar } from 'notistack';
import { generateItemReport } from 'src/api/inventory';
import appIcons from "../../appIcons";

// ----------------------------------------------------------------------

// ----------------------------------------------------------------------

export default function DownloadReport() {
  const [isGettingDetails, setIsGettingDetails] = useState<boolean>(false);

  const { enqueueSnackbar } = useSnackbar();

  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [disableButton, setDisableButton] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const handleChange = (newValue: Date | null, isStart: boolean) => {
    if (isStart) {
      setStartDate(newValue);
    } else {
      setEndDate(newValue);
    }
  };

  useEffect(() => {
    if (startDate && endDate) {
      if (startDate <= endDate) {
        setError('');
        setDisableButton(false);
      } else {
        setError('End date needs to be after start date');
        setDisableButton(true);
      }
    } else {
      setDisableButton(true);
    }
  }, [startDate, endDate]);

  const onClick = () => {
    if (startDate && endDate) {
      const startDateString = `${startDate.getFullYear()}-${startDate.getMonth() + 1}`;
      const endDateString = `${endDate.getFullYear()}-${endDate.getMonth() + 1}`;
      setIsGettingDetails(true);
      generateItemReport(startDateString, endDateString)
        .then((res) => {
          const content = res.headers['content-type'];
          download(res.data, 'Report.xlsx', content);
          enqueueSnackbar('Download Complete!');
        })
        .catch((err) => {
          enqueueSnackbar('Error when downloading, please try again.', { variant: 'error' });
        })
        .finally(() => {
          setIsGettingDetails(false);
          setStartDate(null);
          setEndDate(null);
        });
    }
  };

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column' }}>
      <CardHeader title="Download Report" />

      <Box sx={{ flexGrow: 1, px: 3, pb: 3 }}>
        <Grid container justifyContent="center" sx={{ mt: 2 }}>
          <DesktopDatePicker
            views={['year', 'month']}
            label="Start Date"
            inputFormat="MM/yyyy"
            value={startDate}
            onChange={(date: Date | null) => handleChange(date, true)}
            renderInput={(params) => <TextField {...params} fullWidth />}
          />
          <DesktopDatePicker
            views={['year', 'month']}
            label="End Date"
            inputFormat="MM/yyyy"
            value={endDate}
            onChange={(date: Date | null) => handleChange(date, false)}
            renderInput={(params) => (
              <TextField {...params} fullWidth sx={{ mt: 3 }} error={!!error} helperText={error} />
            )}
          />
          <LoadingButton
            loading={isGettingDetails}
            disabled={disableButton}
            onClick={onClick}
            fullWidth
            sx={{ mt: 2 }}
            variant="contained"
          >
            <Iconify icon={appIcons.download} width={23} height={23} sx={{ mb: 0.5, mr: 1 }} />
            Generate Report
          </LoadingButton>
        </Grid>
      </Box>
    </Card>
  );
}
