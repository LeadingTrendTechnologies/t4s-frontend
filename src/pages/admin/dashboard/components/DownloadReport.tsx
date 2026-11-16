import { Box, Card, CardHeader, Grid, TextField } from '@mui/material';
import Iconify from 'src/components/Iconify';
import { DesktopDatePicker, LoadingButton } from '@mui/lab';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import { useEffect, useState } from 'react';
import { useQueryClient } from 'react-query';
import download from 'downloadjs';
import { useSnackbar } from 'notistack';
import { generateItemReport } from 'src/api/inventory';
import { QueryKey } from 'src/hooks/useQueryHook';
import appIcons from 'src/appIcons';
import { isConnectionError } from 'src/utils/axios';
import { waitForPaint } from 'src/utils/waitForPaint';

const MONTH_YEAR_MASK = '__/____';

const toReportDate = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${month}/${date.getFullYear()}`;
};

export default function DownloadReport() {
  const queryClient = useQueryClient();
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

  const onClick = async () => {
    if (!startDate || !endDate) {
      return;
    }
    const startDateString = toReportDate(startDate);
    const endDateString = toReportDate(endDate);
    setIsGettingDetails(true);
    try {
      await waitForPaint();
      const [{ buildItemReportWorkbook }, report] = await Promise.all([
        import('src/utils/itemReportWorkbook'),
        queryClient.fetchQuery(
          [QueryKey.itemReport, startDateString, endDateString],
          () => generateItemReport(startDateString, endDateString),
          { staleTime: Infinity, cacheTime: Infinity }
        ),
      ]);
      const file = await buildItemReportWorkbook(report);
      download(file, 'Report.xlsx', file.type);
      enqueueSnackbar('Download Complete!');
    } catch (downloadError: unknown) {
      if (!isConnectionError(downloadError)) {
        enqueueSnackbar('Error when downloading, please try again.', { variant: 'error' });
      }
    } finally {
      setIsGettingDetails(false);
      setStartDate(null);
      setEndDate(null);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Card sx={{ display: 'flex', flexDirection: 'column' }}>
        <CardHeader title="Download Report" />

        <Box sx={{ flexGrow: 1, px: 3, pb: 3 }}>
          <Grid container justifyContent="center" sx={{ mt: 2 }}>
            <DesktopDatePicker
              views={['year', 'month']}
              label="Start Date"
              inputFormat="MM/yyyy"
              mask={MONTH_YEAR_MASK}
              disableMaskedInput={false}
              disabled={isGettingDetails}
              value={startDate}
              onChange={(date: Date | null) => handleChange(date, true)}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
            <DesktopDatePicker
              views={['year', 'month']}
              label="End Date"
              inputFormat="MM/yyyy"
              mask={MONTH_YEAR_MASK}
              disableMaskedInput={false}
              disabled={isGettingDetails}
              value={endDate}
              onChange={(date: Date | null) => handleChange(date, false)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  sx={{ mt: 3 }}
                  error={!!error}
                  helperText={error}
                />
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
    </LocalizationProvider>
  );
}
