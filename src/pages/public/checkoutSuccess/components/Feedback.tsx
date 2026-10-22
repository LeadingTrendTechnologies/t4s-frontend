import {
  Button,
  Checkbox,
  Dialog,
  Grid,
  Rating,
  Slide,
  TextField,
  Typography,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { FC, useState } from 'react';
import { TransitionProps } from 'react-transition-group/Transition';
import Iconify from 'src/components/Iconify';
import {axiosInstance} from 'src/utils/axios';
import appIcons from '../../../../appIcons';
import { useTranslation } from 'react-i18next';

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface FeedbackProps {
  email: string;
  name: string;
  school: string;
  id: string;
}

export const Feedback: FC<FeedbackProps> = (props) => {
  const { email, name, school, id } = props;

  const { t } = useTranslation(['common', 'checkoutSuccess']);

  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [rating, setRating] = useState<number | null>(0);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [checkboxState, setCheckboxState] = useState<boolean>(true);

  const { enqueueSnackbar } = useSnackbar();

  const onclick = () => {
    setOpenDialog((oldState) => !oldState);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFeedbackText(event.target.value);
  };

  const onCancel = () => {
    setOpenDialog(false);
    setRating(0);
    setFeedbackText('');
  };

  const onSubmit = () => {
    const user = checkboxState
      ? undefined
      : {
          email,
          name,
          school,
          id,
        };

    axiosInstance.post('/shopping/feedback', {
      user,
      feedback: {
        rating,
        response: feedbackText,
      },
    });

    enqueueSnackbar(t('checkoutSuccess:feedBack.thankYouForFeedback'));

    onCancel();
  };

  return (
    <>
      <Button size="medium" sx={{ px: 5, py: 1.5 }} variant="contained" onClick={onclick}>
        <Iconify icon={appIcons.star} sx={{ mr: 2 }} height={20} width={20} />
        {t('checkoutSuccess:feedBack.rateApp')}
      </Button>

      <Dialog fullWidth onClose={onclick} open={openDialog} TransitionComponent={Transition}>
        <Grid sx={{ p: 4 }}>
          <Grid container direction="column" justifyContent="center" alignItems="center">
            <Typography variant="h5">{t('checkoutSuccess:feedBack.title')}</Typography>
            <Rating
              value={rating}
              sx={{ mt: 2 }}
              size="large"
              onChange={(_: any, newValue: number | null) => {
                setRating(newValue);
              }}
            />
            <Typography sx={{ mb: 3, mt: 1 }} variant="caption">
              {t('checkoutSuccess:feedBack.useStars')}
            </Typography>
            <TextField
              placeholder="Describe your experience here"
              multiline
              rows={5}
              fullWidth
              value={feedbackText}
              onChange={handleChange}
            />
            <Grid container alignItems="center" sx={{ mt: 1 }}>
              <Checkbox
                checked={checkboxState}
                onChange={() => setCheckboxState((currentState) => !currentState)}
              />
              <Typography>{t('checkoutSuccess:feedBack.makeFeedbackAnonymous')}</Typography>
            </Grid>
          </Grid>
          <Grid container justifyContent="center" sx={{ mt: 2 }}>
            <Button size="large" onClick={onCancel}>
              {t('common:cancel')}
            </Button>
            <Button size="large" onClick={onSubmit}>
              {t('common:submit')}
            </Button>
          </Grid>
        </Grid>
      </Dialog>
    </>
  );
};
