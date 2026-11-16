import { Grid, Typography, Button, styled } from '@mui/material';
import React, { FC, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Shopper, ShopperResponse } from 'src/@types/shopping';
import { InputCode } from '../InputCode';
import { InputInfoForm } from '../InputInfoForm';
import { disableButton } from '../MakeReservation';
import { UpdateUserInfo } from './UpdateUserInfo';
import { useTranslation } from 'react-i18next';
import { getShopper } from 'src/api/shopper';

interface FirstStepProps {
  showInputInfo: boolean;
  isMobile: boolean;
  setShowInputInfo: React.Dispatch<React.SetStateAction<boolean>>;
  methods: UseFormReturn<
    {
      code1: string;
      code2: string;
      code3: string;
      code4: string;
    },
    any
  >;
  gotInfoSuccessfully: boolean;
  setGotInfoSuccessfully: React.Dispatch<React.SetStateAction<boolean>>;
  message: string;
  setMessage: React.Dispatch<React.SetStateAction<string>>;
  step: number;
  setUser: React.Dispatch<React.SetStateAction<Shopper | null>>;
}

const InfoContainer = styled(Grid)(({ theme }) => ({
  width: '100%',
}));

export const FirstStep: FC<FirstStepProps> = (props) => {
  const {
    step,
    showInputInfo,
    methods,
    isMobile,
    setShowInputInfo,
    gotInfoSuccessfully,
    setGotInfoSuccessfully,
    message,
    setMessage,
    setUser,
  } = props;

  const { t } = useTranslation(['reservation']);

  const [updateInfo, setUpdateInfo] = useState<boolean>(false);
  const [tempShopper, setTempShopper] = useState<Shopper>();

  const toggleUpdateInfo = () => {
    setUpdateInfo(!updateInfo);
  };

  const getShopperInfo = async (code: string) => {
    getShopper({ shopperId: code, checkLastUpdated: true })
      .then((data: ShopperResponse) => {
        const { needsUpdated, shopper } = data;
        setUpdateInfo(needsUpdated ?? false);
        setGotInfoSuccessfully(true);

        setMessage(
          t('reservation:reserveSpot.firstStep.inputCode.successMessage', {
            user: shopper.firstName,
          })
        );
        setUser(shopper);

        if (!needsUpdated) {
          setTempShopper(shopper);
        }
      })
      .catch((error) => {
        setGotInfoSuccessfully(false);
        setMessage(error.message);
        console.error(error);
      });
  };

  return (
    <>
      <UpdateUserInfo toggleOpen={toggleUpdateInfo} open={updateInfo} shopper={tempShopper} />
      <Grid sx={{ mt: 4 }}>
        <InfoContainer
          container
          sx={{
            mb: 4,
            flexDirection: 'column',
            alignContent: showInputInfo ? 'flex-start' : 'center',
          }}
        >
          <Typography variant="h6" sx={{
            textAlign: showInputInfo ? 'start' : 'center'
          }}>
            {t(
              `reservation:reserveSpot.firstStep.${showInputInfo ? 'inputInfo' : 'inputCode'}.title`
            )}
          </Typography>
          <Grid container sx={{ mt: 1 }}>
            {showInputInfo ? (
              <InputInfoForm
                setGotInfoSuccessfully={setGotInfoSuccessfully}
                setMessage={setMessage}
                message={message}
                setUser={setUser}
              />
            ) : (
              <InputCode
                methods={methods}
                onMaxInputHit={getShopperInfo}
                gotInfoSuccessfully={gotInfoSuccessfully}
                message={message}
              />
            )}
          </Grid>
        </InfoContainer>
        <Grid
          container
          sx={{
            justifyContent: showInputInfo ? 'flex-start' : 'center',
            mb: 2,
            mt: isMobile ? 1 : 0
          }}>
          <Typography variant="subtitle2" sx={{
            textAlign: "center"
          }}>
            {t(
              `reservation:reserveSpot.firstStep.${
                showInputInfo ? 'inputInfo' : 'inputCode'
              }.optionOptionDescription`
            )}
            <Button
              variant="text"
              disabled={!disableButton(message, step, gotInfoSuccessfully)}
              sx={{ ml: isMobile ? -1 : 1 }}
              onClick={() => setShowInputInfo((oldState) => !oldState)}
            >
              {t(
                `reservation:reserveSpot.firstStep.${
                  showInputInfo ? 'inputInfo' : 'inputCode'
                }.otherOption`
              )}
            </Button>
          </Typography>
        </Grid>
      </Grid>
    </>
  );
};
