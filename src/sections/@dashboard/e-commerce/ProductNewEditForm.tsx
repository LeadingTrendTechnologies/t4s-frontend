import * as Yup from 'yup';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useMemo, useState } from 'react';
// form
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Icon } from '@iconify/react';
import { styled } from '@mui/material/styles';
import { LoadingButton } from '@mui/lab';
import {
  Card,
  Chip,
  Grid,
  Stack,
  TextField,
  Typography,
  Autocomplete,
  InputAdornment,
  Button,
  Divider,
  ButtonGroup,
  DialogTitle,
  Drawer,
  DialogContent,
  DialogActions,
  Tooltip,
} from '@mui/material';
// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// @types
import { Product } from '../../../@types/product';
// components
import {
  FormProvider,
  RHFSwitch,
  RHFSelect,
  RHFEditor,
  RHFTextField,
  RHFRadioGroup,
  RHFUploadMultiFile,
} from '../../../components/hook-form';
import { DialogAnimate } from 'src/components/animate';

// ----------------------------------------------------------------------

const GENDER_OPTION = ['Men', 'Women', 'Kids'];

const CATEGORY_OPTION = [
  { group: 'Clothing', classify: ['Shirts', 'T-shirts', 'Jeans', 'Leather'] },
  { group: 'Tailored', classify: ['Suits', 'Blazers', 'Trousers', 'Waistcoats'] },
  { group: 'Accessories', classify: ['Shoes', 'Backpacks and bags', 'Bracelets', 'Face masks'] },
];

const TAGS_OPTION = [
  'Toy Story 3',
  'Logan',
  'Full Metal Jacket',
  'Dangal',
  'The Sting',
  '2001: A Space Odyssey',
  "Singin' in the Rain",
  'Toy Story',
  'Bicycle Thieves',
  'The Kid',
  'Inglourious Basterds',
  'Snatch',
  '3 Idiots',
];

const LabelStyle = styled(Typography)(({ theme }) => ({
  ...theme.typography.subtitle2,
  color: theme.palette.text.secondary,
  marginBottom: theme.spacing(1),
}));

// ----------------------------------------------------------------------

interface FormValuesProps extends Partial<Product> {
  taxes: boolean;
  inStock: boolean;
}

type Props = {
  isEdit: boolean;
  currentProduct?: Product;
};

export default function ProductNewEditForm({ isEdit, currentProduct }: Props) {
  const navigate = useNavigate();

  const [openModal, setOpenModal] = useState(true);
  const [editAmount, setEditAmount] = useState({
    open: false,
    editType: 'sub',
  });

  const { enqueueSnackbar } = useSnackbar();

  const NewProductSchema = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    description: Yup.string(),
    limit: Yup.number().moreThan(0, 'Limit should not be 0'),
    retail: Yup.number().moreThan(0, 'Retail price should not be $0.00'),
  });

  const defaultValues = useMemo(
    () => ({
      name: currentProduct?.name || '',
      description: currentProduct?.description || '',
      images: currentProduct?.images || [],
      code: currentProduct?.code || '',
      sku: currentProduct?.sku || '',
      price: currentProduct?.price || 0,
      priceSale: currentProduct?.priceSale || 0,
      tags: currentProduct?.tags || [TAGS_OPTION[0]],
      inStock: true,
      taxes: true,
      gender: currentProduct?.gender || GENDER_OPTION[2],
      category: currentProduct?.category || CATEGORY_OPTION[0].classify[1],
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentProduct]
  );

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(NewProductSchema),
    defaultValues,
  });

  const {
    reset,
    watch,
    control,
    setValue,
    getValues,
    handleSubmit,
    formState: { isSubmitting, isDirty },
  } = methods;

  const values = watch();

  useEffect(() => {
    if (isEdit && currentProduct) {
      reset(defaultValues);
    }
    if (!isEdit) {
      reset(defaultValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, currentProduct]);

  const onSubmit = async (data: FormValuesProps) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      reset();
      enqueueSnackbar(!isEdit ? 'Create success!' : 'Update success!');
      navigate(PATH_DASHBOARD.eCommerce.list);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDrop = useCallback(
    (acceptedFiles) => {
      setValue(
        'images',
        acceptedFiles.map((file: Blob | MediaSource) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file),
          })
        )
      );
    },
    [setValue]
  );

  const handleRemoveAll = () => {
    setValue('images', []);
  };

  const handleRemove = (file: File | string) => {
    const filteredItems = values.images?.filter((_file) => _file !== file);
    setValue('images', filteredItems);
  };

  const locations: { [key: string]: number } = {
    A5: 34,
    A7: 50,
  };

  const onDelete = (location: string) => {
    // let test = locations;
    // delete test[location];
    // this.selectedItem.locations = {};
    // this.selectedItem.locations = test;
    // delete locations[location];
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={3}>
              <RHFTextField name="name" label="Item Name" />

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
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Stack spacing={3}>
            <Card sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" gutterBottom>
                  Location (s)
                </Typography>

                <Tooltip title="Add Location">
                  <Button fullWidth={false}>
                    <Icon icon="carbon:add-alt" width={30} height={30} />
                  </Button>
                </Tooltip>
              </Stack>

              {/* <LabelStyle>No locations found</LabelStyle> */}
              {locations && Object.entries(locations).length ? (
                <Stack spacing={2}>
                  {Object.entries(locations).map((location) => (
                    <Stack
                      spacing={1}
                      mt={1}
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      key={location[0]}
                    >
                      <Stack spacing={1} mt={1} direction="row" alignItems="center">
                        <Typography>{`${location[0]} (${location[1]})`}</Typography>
                        <ButtonGroup>
                          <Tooltip title="Add Amount">
                            <Button fullWidth={false}>
                              <Icon icon="akar-icons:plus" width="15" />
                            </Button>
                          </Tooltip>
                          <Tooltip title="Subtract Amount">
                            <Button fullWidth={false}>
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
            </Card>

            <Card sx={{ p: 3 }}>
              <Stack spacing={3} mb={2}>
                <RHFTextField
                  name="limit"
                  label="Limit"
                  type="number"
                  value={getValues('price') === 0 ? '' : getValues('price')}
                  onChange={(event) => setValue('price', Number(event.target.value))}
                />

                <RHFTextField
                  name="retail"
                  label="Retail"
                  placeholder="0.00"
                  value={getValues('priceSale') === 0 ? '' : getValues('priceSale')}
                  onChange={(event) => setValue('price', Number(event.target.value))}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    type: 'number',
                  }}
                />
              </Stack>
            </Card>

            <LoadingButton type="submit" variant="contained" size="large" loading={isSubmitting}>
              {!isEdit ? 'Create Item' : 'Save Changes'}
            </LoadingButton>
            {isDirty && (
              <Button variant="contained" size="large" color="secondary" onClick={() => reset()}>
                Cancel
              </Button>
            )}
          </Stack>
        </Grid>
      </Grid>
      {/* <DialogAnimate open={openModal}>
        <DialogTitle>Edit Event</DialogTitle>
        <DialogContent>
          <Typography>A5 (34)</Typography>
        </DialogContent>
        <DialogActions>
          <LoadingButton type="submit" variant="contained" fullWidth={false} loading={isSubmitting}>
            {!isEdit ? 'Create Item' : 'Save Changes'}
          </LoadingButton>
        </DialogActions>
      </DialogAnimate> */}
      {/* <Drawer anchor="right" open={openModal}>
        <DialogTitle>Edit Event</DialogTitle>
      </Drawer> */}
    </FormProvider>
  );
}
