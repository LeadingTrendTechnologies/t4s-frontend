import { Box, Card, CardHeader, Grid, TextField } from '@mui/material';
import Iconify from 'src/components/Iconify';
import { DesktopDatePicker, LoadingButton } from '@mui/lab';
import { useEffect, useState } from 'react';
import download from 'downloadjs';
import { useSnackbar } from 'notistack';
import { generateItemReport } from 'src/api/inventory';
import appIcons from 'src/appIcons';
import { buildItemReportWorkbook } from 'src/utils/itemReportWorkbook';
import { isConnectionError } from 'src/utils/axios';

const MONTH_YEAR_MASK = '__/____';

const toReportDate = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${month}/${date.getFullYear()}`;
};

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
      const startDateString = toReportDate(startDate);
      const endDateString = toReportDate(endDate);
      setIsGettingDetails(true);
      generateItemReport(startDateString, endDateString)
        .then((report) => buildItemReportWorkbook(report))
        .then((file) => {
          download(file, 'Report.xlsx', file.type);
          enqueueSnackbar('Download Complete!');
        })
        .catch((error: unknown) => {
          if (!isConnectionError(error)) {
            enqueueSnackbar('Error when downloading, please try again.', { variant: 'error' });
          }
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
            mask={MONTH_YEAR_MASK}
            disableMaskedInput={false}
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
