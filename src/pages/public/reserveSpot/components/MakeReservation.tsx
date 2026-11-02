import { LoadingButton } from '@mui/lab';
import {
  Box,
  Button,
  Grid,
  Step,
  StepLabel,
  Stepper,
  styled,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import React, { FC, useState } from 'react';
import { Shopper } from 'src/@types/shopping';
import { useCodeInput } from 'src/hooks/useCodeInput';
import { FirstStep } from './steps/FirstStep';
import { SecondStep } from './steps/SecondStep';
import { useTranslation } from 'react-i18next';
import { AvailableSpots } from 'src/@types/calendar';

interface MakeReservationProps {
  spots: AvailableSpots;
  makeReservation: (user: Shopper | null, selectedTime: string) => Promise<string>;
}

const SectionContainer = styled(Grid)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignContent: 'center',
  width: '100%',
}));

export const disableButton = (
  message: string,
  step: number,
  gotInfoSuccessfully: boolean,
  selectedTime?: string
) => {
  if (step === 0) {
    return !message || !gotInfoSuccessfully;
  }
  if (step === 1) {
    return !selectedTime;
  }
  return true;
};

export const MakeReservation: FC<MakeReservationProps> = (props) => {
  const { spots, makeReservation } = props;

  const { t } = useTranslation(['common', 'reservation']);

  const steps = [
    t('reservation:reserveSpot.firstStep.stepperTitle'),
    t('reservation:reserveSpot.secondStep.stepperTitle'),
  ];

  const [activeStep, setActiveStep] = useState<number>(0);
  const [showInputInfo, setShowInputInfo] = useState<boolean>(false);
  const [gotInfoSuccessfully, setGotInfoSuccessfully] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [user, setUser] = useState<Shopper | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const methods = useCodeInput();

  const handleNext = async () => {
    if (activeStep + 1 < steps.length) {
      setGotInfoSuccessfully(false);
      setMessage('');
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    } else {
      setIsSaving(true);
      try {
        const response = await makeReservation(user, selectedTime);
        if (response) {
          setMessage(response);
          setGotInfoSuccessfully(false);
        }
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleBack = () => {
    if (user) {
      setGotInfoSuccessfully(true);
      setMessage(
        t('reservation:reserveSpot.firstStep.inputCode.successMessage', { user: user.firstName })
      );
    }
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  return (
    <SectionContainer container>
      <Stepper activeStep={activeStep} sx={{ width: isMobile ? '100%' : '50%', display: 'flex' }}>
        {steps.map((label) => {
          const stepProps: { completed?: boolean } = {};
          const labelProps: {
            optional?: React.ReactNode;
          } = {};
          return (
            <Step key={label} {...stepProps}>
              <StepLabel {...labelProps}>{label}</StepLabel>
            </Step>
          );
        })}
      </Stepper>

      {activeStep === 0 && (
        <FirstStep
          step={0}
          methods={methods}
          isMobile={isMobile}
          setShowInputInfo={setShowInputInfo}
          showInputInfo={showInputInfo}
          gotInfoSuccessfully={gotInfoSuccessfully}
          setGotInfoSuccessfully={setGotInfoSuccessfully}
          message={message}
          setMessage={setMessage}
          setUser={setUser}
        />
      )}

      {activeStep === 1 && (
        <SecondStep
          spots={spots}
          setSelectedTime={setSelectedTime}
          selectedTime={selectedTime}
          message={message}
          gotInfoSuccessfully={gotInfoSuccessfully}
        />
      )}

      <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
        <Button color="inherit" disabled={activeStep === 0} onClick={handleBack} sx={{ mr: 1 }}>
          {t('common:back')}
        </Button>
        <Box sx={{ flex: '1 1 auto' }} />
        <LoadingButton
          disabled={disableButton(message, activeStep, gotInfoSuccessfully, selectedTime)}
          onClick={handleNext}
          loading={isSaving}
        >
          {t(`common:${activeStep === steps.length - 1 ? 'finish' : 'next'}`)}
        </LoadingButton>
      </Box>
    </SectionContainer>
  );
};
