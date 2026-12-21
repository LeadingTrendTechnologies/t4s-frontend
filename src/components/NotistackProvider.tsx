import { forwardRef, ReactNode, useEffect } from 'react';
import { CustomContentProps, SnackbarProvider, SnackbarKey, useSnackbar } from 'notistack';
// @mui
import { useTheme } from '@mui/material/styles';
import { Box, GlobalStyles, Typography } from '@mui/material';
// theme
import { ColorSchema } from '../theme/palette';
//
import Iconify from './Iconify';
import { IconButtonAnimate } from './animate';
import appIcons from 'src/appIcons';
import { setErrorNotifier } from 'src/utils/notify';

// ----------------------------------------------------------------------

const VARIANT_COLOR: Partial<Record<string, ColorSchema>> = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info',
};

function SnackbarStyles() {
  return (
    <GlobalStyles
      styles={{
        '.notistack-SnackbarContainer': {
          top: 'calc(14px + env(safe-area-inset-top, 0px)) !important',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
          paddingRight: 'env(safe-area-inset-right, 0px)',
        },
      }}
    />
  );
}

// ----------------------------------------------------------------------

function ConnectionErrorNotifier() {
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    setErrorNotifier((message) => {
      enqueueSnackbar(message, { variant: 'error', autoHideDuration: 6000 });
    });

    return () => setErrorNotifier(null);
  }, [enqueueSnackbar]);

  return null;
}

type Props = {
  children: ReactNode;
};

function SnackbarCloseButton({ snackbarKey }: { snackbarKey: SnackbarKey }) {
  const { closeSnackbar } = useSnackbar();

  return (
    <IconButtonAnimate
      size="small"
      aria-label="Close"
      onClick={() => closeSnackbar(snackbarKey)}
      sx={{ p: 0.5, color: 'inherit' }}
    >
      <Iconify icon={appIcons.close} width={18} height={18} />
    </IconButtonAnimate>
  );
}

const SnackbarContent = forwardRef<HTMLDivElement, CustomContentProps>(function SnackbarContent(
  props,
  ref
) {
  const {
    id,
    message,
    action,
    iconVariant,
    variant = 'success',
    hideIconVariant,
    style,
    className,
  } = props;
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  const variantColor = VARIANT_COLOR[variant];
  const textColor = variantColor
    ? theme.palette[variantColor][isLight ? 'darker' : 'lighter']
    : theme.palette.text.primary;
  const backgroundColor = variantColor
    ? theme.palette[variantColor][isLight ? 'lighter' : 'darker']
    : theme.palette.background.paper;
  const borderColor = variantColor
    ? theme.palette[variantColor][isLight ? 'light' : 'dark']
    : theme.palette.divider;
  const resolvedAction = typeof action === 'function' ? action(id) : action;
  const icon = !hideIconVariant ? iconVariant[variant] : null;

  return (
    <Box
      ref={ref}
      role="alert"
      aria-describedby="notistack-snackbar"
      className={className}
      style={style}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.25,
        width: '100%',
        minWidth: { sm: 288 },
        maxWidth: 420,
        py: 1.25,
        px: 1.5,
        borderRadius: `${Number(theme.shape.borderRadius) * 1.5}px`,
        border: `1px solid ${borderColor}`,
        color: textColor,
        backgroundColor,
        boxShadow: theme.customShadows.z8,
        pointerEvents: 'auto',
      }}
    >
      {icon ? (
        <Box component="span" sx={{ display: 'flex', mt: '2px', flexShrink: 0 }}>
          {icon}
        </Box>
      ) : null}

      <Typography
        id="notistack-snackbar"
        variant="body2"
        sx={{
          flex: 1,
          py: 0.25,
          fontWeight: theme.typography.fontWeightMedium,
          color: 'inherit',
          overflowWrap: 'anywhere',
        }}
      >
        {message}
      </Typography>

      {resolvedAction ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            ml: 0.5,
            color: 'inherit',
            flexShrink: 0,
            '& .MuiButton-root': { color: 'inherit' },
          }}
        >
          {resolvedAction}
        </Box>
      ) : null}
    </Box>
  );
});

export default function NotistackProvider({ children }: Props) {
  return (
    <>
      <SnackbarStyles />

      <SnackbarProvider
        maxSnack={5}
        preventDuplicate
        autoHideDuration={3000}
        variant="success"
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        Components={{
          default: SnackbarContent,
          success: SnackbarContent,
          error: SnackbarContent,
          warning: SnackbarContent,
          info: SnackbarContent,
        }}
        iconVariant={{
          info: <SnackbarIcon icon={appIcons.info} color="info" />,
          success: <SnackbarIcon icon={appIcons.checkCircle} color="success" />,
          warning: <SnackbarIcon icon={appIcons.triangleAlert} color="warning" />,
          error: <SnackbarIcon icon={appIcons.circleAlert} color="error" />,
        }}
        action={(snackbarKey) => <SnackbarCloseButton snackbarKey={snackbarKey} />}
      >
        <ConnectionErrorNotifier />
        {children}
      </SnackbarProvider>
    </>
  );
}

// ----------------------------------------------------------------------

type SnackbarIconProps = {
  icon: string;
  color: ColorSchema;
};

function SnackbarIcon({ icon, color }: SnackbarIconProps) {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';

  return (
    <Iconify
      icon={icon}
      width={22}
      height={22}
      sx={{ color: theme.palette[color][isLight ? 'main' : 'light'] }}
    />
  );
}
