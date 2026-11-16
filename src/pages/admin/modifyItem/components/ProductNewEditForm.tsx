import * as Yup from 'yup';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Icon } from '@iconify/react';
import { styled } from '@mui/material/styles';
import { LoadingButton } from '@mui/lab';
import {
  Card,
  Grid,
  Stack,
  Typography,
  InputAdornment,
  Button,
  ButtonGroup,
  Tooltip,
  Skeleton,
} from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { FormProvider, RHFTextField } from 'src/components/hook-form';
import { AdminInputItem, Locations } from 'src/@types/item';
import { IncrementAmountDialog } from 'src/pages/admin/inventory/components/IncrementAmountDialog';
import { AddNewBinDialog } from 'src/pages/admin/inventory/components/AddNewBinDialog';
import { createItem, deleteItem, updateItem } from 'src/api/inventory';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import { QueryKey, useInvalidateQueries, useMutateData } from 'src/hooks/useQueryHook';
import { isConnectionError } from 'src/utils/axios';

// ----------------------------------------------------------------------

const LabelStyle = styled(Typography)(({ theme }) => ({
  ...theme.typography.subtitle2,
  color: theme.palette.text.secondary,
  marginBottom: theme.spacing(1),
}));

type Props = {
  isEdit: boolean;
  currentProduct: AdminInputItem;
  isLoading: boolean;
};

const NewProductSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  description: Yup.string().notRequired(),
  limit: Yup.number()
    .notRequired()
    .nullable()
    .transform((currentValue, originalValue) => (originalValue === '' ? null : currentValue)),
  retail: Yup.number()
    .notRequired()
    .nullable()
    .transform((currentValue, originalValue) => (originalValue === '' ? null : currentValue)),
  minimum: Yup.number()
    .transform((currentValue, originalValue) => (originalValue === '' ? null : currentValue))
    .notRequired()
    .nullable(),
});

export default function ProductNewEditForm({ isEdit, currentProduct, isLoading }: Props) {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const [locations, setLocations] = useState<Locations>({});
  const [openIncrementDialog, setOpenIncrementDialog] = useState<boolean>(false);
  const [openNewBinDialog, setOpenNewBinDialog] = useState<boolean>(false);
  const [locationsModified, setLocationsModified] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [confirmButtonLoading, setConfirmButtonLoading] = useState<boolean>(false);
  const invalidateQueries = useInvalidateQueries([QueryKey.adminInventory, QueryKey.userInventory]);
  const [updateInfo, setUpdateInfo] = useState<{
    type: 'add' | 'subtract';
    bin: string;
  }>({ type: 'add', bin: '' });

  const { mutateAsync: deleteItemMutation } = useMutateData<any>(deleteItem, [
    QueryKey.adminInventory,
  ]);

  const defaultValues = useMemo(
    () => ({
      _id: currentProduct._id,
      name: currentProduct.name,
      description: currentProduct.description,
      limit: currentProduct.limit,
      retail: currentProduct.retail,
      minimum: currentProduct.minimum,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentProduct, isEdit]
  );

  useEffect(() => {
    setLocations({ ...currentProduct.locations });
  }, [currentProduct]);

  useEffect(() => {
    setLocationsModified(JSON.stringify(locations) !== JSON.stringify(currentProduct.locations));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locations]);

  const methods = useForm<AdminInputItem>({
    resolver: yupResolver(NewProductSchema) as any,
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isDirty },
  } = methods;

  useEffect(() => {
    if (isEdit && currentProduct) {
      reset(defaultValues);
    }
    if (!isEdit) {
      reset(defaultValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, currentProduct]);

  const requestComplete = (message: string) => {
    enqueueSnackbar(message);
  };

  const requestFailed = (message: string) => {
    enqueueSnackbar(message, { variant: 'error' });
  };

  const onSubmit = async (data: AdminInputItem) => {
    setIsSubmitting(true);
    if (data._id) {
      updateItem(data, locations)
        .then(async () => {
          await invalidateQueries();
          requestComplete('Item successfully saved!');
          setLocationsModified(false);
          window.location.reload();
        })
        .catch((err: unknown) => {
          if (!isConnectionError(err)) {
            requestFailed('Error when saving item, please try again.');
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    } else {
      createItem(data, locations)
        .then(async (res) => {
          await invalidateQueries();
          requestComplete('Item successfully saved!');
          setLocationsModified(false);
          navigate(`${PATH_DASHBOARD.inventory.root}/${res}`, {
            replace: true,
          });
        })
        .catch((err: unknown) => {
          if (!isConnectionError(err)) {
            requestFailed('Error when saving item, please try again.');
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    }
  };

  const onDelete = (location: string) => {
    setLocations((oldState) => {
      const newLocations = { ...oldState };
      delete newLocations[location];

      return newLocations;
    });
  };

  const onUpdateAmount = (type: 'add' | 'subtract', bin: string) => {
    setUpdateInfo({ type, bin });
    setOpenIncrementDialog(true);
  };

  const onAddBin = () => {
    setOpenNewBinDialog(true);
  };

  const onCancelUpdate = () => {
    setOpenIncrementDialog(false);
    setOpenNewBinDialog(false);
  };

  const onModifyAmount = (amount: number, bin: string) => {
    setLocations((oldState) => {
      let amountInBin = 0;
      const locations = { ...oldState };
      if (locations[bin]) {
        amountInBin = locations[bin];
      }
      amountInBin += amount;

      locations[bin] = amountInBin;

      return locations;
    });
    onCancelUpdate();
  };

  const disableButton = () => {
    if (locationsModified) {
      return false;
    }

    return !isDirty;
  };

  const onCancelTotal = () => {
    reset();
    setLocations({ ...currentProduct.locations });
  };

  const onDeleteItem = () => {
    setConfirmButtonLoading(true);

    deleteItemMutation({ id: currentProduct._id })
      .then(() => {
        enqueueSnackbar('Item successfully deleted!');
        sessionStorage.setItem('inventory-search', '');

        navigate(PATH_DASHBOARD.inventory.list);
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar('Error when deleting item, please try again.', { variant: 'error' });
        }
      })
      .finally(() => {
        onCancelDelete();
      });
  };

  const onCancelDelete = () => {
    setConfirmButtonLoading(false);
    setConfirmDelete(false);
  };

  return (
    <>
      <IncrementAmountDialog
        open={openIncrementDialog}
        addAmount={updateInfo.type === 'add'}
        bin={updateInfo.bin}
        onCancel={onCancelUpdate}
        onSave={onModifyAmount}
      />
      <MemoizedConfirmDialog
        open={confirmDelete}
        title="Delete Item"
        subtitle="Are you sure you want to delete this item?"
        onConfirm={onDeleteItem}
        onCancel={onCancelDelete}
        confirmButtonText="Delete"
        confirmButtonLoading={confirmButtonLoading}
      />
      <AddNewBinDialog open={openNewBinDialog} onCancel={onCancelUpdate} onSave={onModifyAmount} />
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            {isEdit && (
              <Grid
                container
                sx={{
                  justifyContent: "end",
                  pb: 3,
                  mt: -7.5
                }}>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Iconify
                    icon={appIcons.trash}
                    width={20}
                    height={20}
                    style={{ marginRight: '0.25rem' }}
                  />
                  Delete
                </Button>
              </Grid>
            )}
            <Card sx={{ p: 3 }}>
              {isLoading ? (
                <Grid sx={{ mt: -11, mb: -9 }}>
                  <Skeleton sx={{ width: '100%', height: 400 }} />
                </Grid>
              ) : (
                <Stack spacing={3}>
                  <RHFTextField name="name" label="Item Name*" />

                  <div>
                    <LabelStyle>Description</LabelStyle>
                    <RHFTextField
                      fullWidth
                      name="description"
                      placeholder="Enter your message here."
                      multiline
                      rows={4}
                    />
                  </div>
                </Stack>
              )}
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={3}>
              <Card sx={{ p: 3 }}>
                {isLoading ? (
                  <Grid sx={{ mt: -4, mb: -4 }}>
                    <Skeleton sx={{ width: '100%', height: 150 }} />
                  </Grid>
                ) : (
                  <>
                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}>
                      <Typography variant="h6" gutterBottom>
                        Location (s)
                      </Typography>

                      <Tooltip title="Add Location">
                        <Button onClick={onAddBin} fullWidth={false}>
                          <Icon icon="carbon:add-alt" width={30} height={30} />
                        </Button>
                      </Tooltip>
                    </Stack>

                    {locations && Object.entries(locations).length ? (
                      <Stack spacing={2}>
                        {Object.entries(locations).map((location) => (
                          <Stack
                            spacing={1}
                            direction="row"
                            key={location[0]}
                            sx={{
                              mt: 1,
                              justifyContent: "space-between",
                              alignItems: "center"
                            }}>
                            <Stack
                              spacing={1}
                              direction="row"
                              sx={{
                                mt: 1,
                                alignItems: "center"
                              }}>
                              <Typography>{`${location[0]} (${location[1]})`}</Typography>
                              <ButtonGroup>
                                <Tooltip title="Add Amount">
                                  <Button
                                    onClick={() => onUpdateAmount('add', location[0])}
                                    fullWidth={false}
                                  >
                                    <Icon icon="akar-icons:plus" width="15" />
                                  </Button>
                                </Tooltip>
                                <Tooltip title="Subtract Amount">
                                  <Button
                                    onClick={() => onUpdateAmount('subtract', location[0])}
                                    fullWidth={false}
                                  >
                                    <Icon icon="akar-icons:minus" width="15" />
                                  </Button>
                                </Tooltip>
                              </ButtonGroup>
                            </Stack>
                            <Tooltip title="Delete Location">
                              <Button
                                fullWidth={false}
                                sx={{ color: 'black' }}
                                onClick={() => onDelete(location[0])}
                              >
                                <Icon icon="bi:trash" width="20" />
                              </Button>
                            </Tooltip>
                          </Stack>
                        ))}
                      </Stack>
                    ) : (
                      <LabelStyle>No locations found</LabelStyle>
                    )}
                  </>
                )}
              </Card>

              <Card sx={{ p: 3 }}>
                {isLoading ? (
                  <Grid sx={{ mt: -11, mb: -9 }}>
                    <Skeleton sx={{ width: '100%', height: 400 }} />
                  </Grid>
                ) : (
                  <Stack spacing={3} sx={{
                    mb: 2
                  }}>
                    <RHFTextField
                      name="limit"
                      slotProps={{ inputLabel: { shrink: true } }}
                      placeholder="0"
                      label="Limit"
                      type="number"
                    />

                    <RHFTextField
                      name="retail"
                      label="Retail"
                      placeholder="0.00"
                      slotProps={{
                        inputLabel: { shrink: true },
                        input: {
                          startAdornment: <InputAdornment position="start">$</InputAdornment>,
                          type: 'number',
                        },
                      }}
                    />

                    <RHFTextField
                      name="minimum"
                      placeholder="0"
                      slotProps={{ inputLabel: { shrink: true } }}
                      label="Minimum Amount in Locations"
                      type="number"
                    />
                  </Stack>
                )}
              </Card>

              <LoadingButton
                disabled={disableButton()}
                type="submit"
                variant="contained"
                size="large"
                loading={isSubmitting}
              >
                {!isEdit ? 'Create Item' : 'Save Changes'}
              </LoadingButton>
              {(isDirty || locationsModified) && (
                <Button variant="contained" size="large" color="secondary" onClick={onCancelTotal}>
                  Cancel
                </Button>
              )}
            </Stack>
          </Grid>
        </Grid>
      </FormProvider>
    </>
  );
}
