import { Stack, Typography } from '@mui/material';
import { useFormContext } from 'react-hook-form';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import { passwordRules } from 'src/utils/password';

type Props = {
  name: string;
  confirmName?: string;
};

export default function PasswordRequirements({ name, confirmName }: Props) {
  const { watch } = useFormContext();
  const value: string = watch(name) ?? '';
  const confirmValue: string = confirmName ? watch(confirmName) ?? '' : '';
  const requirements = [
    ...passwordRules.map((rule) => ({
      id: rule.id,
      label: rule.label,
      met: rule.test(value),
    })),
    ...(confirmName
      ? [
          {
            id: 'match',
            label: 'Passwords match',
            met: value.length > 0 && value === confirmValue,
          },
        ]
      : []),
  ];

  return (
    <Stack
      component="ul"
      spacing={0.5}
      aria-label="Password requirements"
      sx={{ m: 0, p: 0, listStyle: 'none' }}
    >
      {requirements.map((rule) => (
        <Stack key={rule.id} component="li" direction="row" spacing={1} sx={{
          alignItems: "center"
        }}>
          <Iconify
            icon={rule.met ? appIcons.checkCircle : appIcons.radioOff}
            sx={{ width: 16, height: 16, color: rule.met ? 'success.main' : 'text.disabled' }}
          />
          <Typography variant="body2" color={rule.met ? 'success.main' : 'text.secondary'}>
            {rule.label}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}
