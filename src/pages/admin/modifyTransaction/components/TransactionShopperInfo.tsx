import { LoadingButton } from '@mui/lab';
import { Button, Divider, Stack, Typography } from '@mui/material';
import React, { FC, useState } from 'react';
import { Transaction } from 'src/@types/transactions';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import useResponsive from 'src/hooks/useResponsive';
import usePermissions from 'src/hooks/usePermissions';
import { formatTime } from 'src/utils/formatTime';
import { SelectShopperDialog } from './SelectShopperDialog';
import { Shopper } from 'src/@types/shopping';

interface TransactionUserInfosProps {
  isNew: boolean;
  shoppers: Shopper[];
  transactionInfo: Transaction;
  setTransactionInfo: React.Dispatch<React.SetStateAction<Transaction>>;
  showUpdateOptions: boolean;
  disableSaveButton: boolean;
  onSave: () => void;
  onCancel: () => void;
  onDelete: () => void;
  selectedShopper: Shopper | null;
  setSelectedShopper: React.Dispatch<React.SetStateAction<Shopper | null>>;
  isSaving: boolean;
}

export const TransactionShopperInfo: FC<TransactionUserInfosProps> = (props) => {
  const {
    isNew,
    shoppers,
    transactionInfo,
    setTransactionInfo,
    showUpdateOptions,
    onSave,
    onCancel,
    onDelete,
    selectedShopper,
    disableSaveButton,
    setSelectedShopper,
    isSaving,
  } = props;
  const isMobile = useResponsive('down', 'sm');
  const { isDirector } = usePermissions();

  const [addShopper, setAddShopper] = useState<boolean>(false);

  const toggleOpen = () => {
    setAddShopper((oldState) => !oldState);
  };

  const addUserClick = () => {
    if (isNew) {
      toggleOpen();
    } else {
      onDelete();
    }
  };

  const onShopperChange = (shopper: Shopper) => {
    setTransactionInfo((oldState) => ({
      ...oldState,
      name: `${shopper.firstName} ${shopper.lastName}`,
      email: shopper.email ?? '',
      school: shopper.school ?? '',
      grade: shopper.grade ?? '',
      shopperId: shopper.shopperId,
      classLoad: shopper.classLoad || 0,
    }));
    toggleOpen();
  };

  return (
    <>
      <SelectShopperDialog
        openDialog={addShopper}
        handleClose={toggleOpen}
        shoppers={shoppers}
        onShopperChange={onShopperChange}
        selectedShopper={selectedShopper}
        setSelectedShopper={setSelectedShopper}
      />
      <Stack
        spacing={{ md: 5 }}
        direction={{ xs: 'column', md: 'row' }}
        divider={
          <Divider
            flexItem
            orientation={isMobile ? 'horizontal' : 'vertical'}
            sx={{ borderStyle: isMobile ? 'solid' : 'dashed', pt: isMobile ? 2 : 0 }}
          />
        }
        sx={{ p: 3, pb: 2 }}
      >
        <Stack sx={{ width: isMobile ? '100%' : '50%' }}>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1
            }}>
            <Typography variant="h6" sx={{ color: 'text.disabled' }}>
              Teacher:
            </Typography>

            {(isNew || !isDirector) && (
              <Button
                size="small"
                startIcon={<Iconify icon={isNew ? appIcons.editPencil : appIcons.trash} />}
                onClick={addUserClick}
              >
                {isNew ? 'Select Teacher' : 'Delete Transaction'}
              </Button>
            )}
          </Stack>
          {!!selectedShopper?.shopperId ? (
            <>
              {transactionInfo.createdAt && (
                <Typography variant="subtitle2">
                  <b>Time:</b> {formatTime(new Date(transactionInfo.createdAt))}
                </Typography>
              )}

              <Typography variant="subtitle2" sx={{ mt: 0.5 }}>
                <b>Name:</b> {selectedShopper.firstName} {selectedShopper.lastName}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                <b>Email:</b> {selectedShopper.email}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                <b>School:</b> {selectedShopper.school}
              </Typography>

              <Typography variant="body2" sx={{ mt: 0.5 }}>
                <b>Grade:</b> {selectedShopper.grade}
              </Typography>
            </>
          ) : (
            <Typography>No teacher data</Typography>
          )}
        </Stack>
        <Stack
          sx={{
            alignItems: "flex-end",
            width: '50%'
          }}>
          {showUpdateOptions && !isMobile && (
            <Stack direction="row">
              <Button onClick={onCancel} variant="contained" sx={{ mr: 2 }}>
                Cancel Changes
              </Button>
              <LoadingButton
                loading={isSaving}
                disabled={disableSaveButton}
                onClick={onSave}
                variant="contained"
              >
                Save Changes
              </LoadingButton>
            </Stack>
          )}
        </Stack>
      </Stack>
    </>
  );
};
