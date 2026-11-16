import { Box, Card, CardHeader, Grid } from '@mui/material';
import Iconify from 'src/components/Iconify';
import { LoadingButton } from '@mui/lab';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import download from 'downloadjs';
import { useSnackbar } from 'notistack';
import { generateItemReport } from 'src/api/inventory';
import { QueryKey } from 'src/hooks/useQueryHook';
import appIcons from 'src/appIcons';
import { isConnectionError } from 'src/utils/axios';
import { waitForPaint } from 'src/utils/waitForPaint';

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
        queryClient.fetchQuery({
          queryKey: [QueryKey.itemReport, startDateString, endDateString],
          queryFn: () => generateItemReport(startDateString, endDateString),
          staleTime: Infinity,
          gcTime: Infinity,
        }),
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
      <Card>
        <CardHeader title="Download Report" />

        <Box sx={{ px: 3, pb: 3 }}>
          <Grid
            container
            sx={{
              justifyContent: "center",
              mt: 2
            }}>
            <DesktopDatePicker
              views={['year', 'month']}
              label="Start Date"
              format="MM/yyyy"
              disabled={isGettingDetails}
              value={startDate}
              onChange={(date: Date | null) => handleChange(date, true)}
              slotProps={{ textField: { fullWidth: true } }}
            />
            <DesktopDatePicker
              views={['year', 'month']}
              label="End Date"
              format="MM/yyyy"
              disabled={isGettingDetails}
              value={endDate}
              onChange={(date: Date | null) => handleChange(date, false)}
              slotProps={{
                textField: {
                  fullWidth: true,
                  sx: { mt: 3 },
                  error: !!error,
                  helperText: error,
                },
              }}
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
