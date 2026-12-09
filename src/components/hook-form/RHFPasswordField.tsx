import { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';

type Props = {
  name: string;
  label: string;
  autoComplete?: string;
};

const AUTOFILL_ANIMATION = 'mui-auto-fill';

export default function RHFPasswordField({
  name,
  label,
  autoComplete = 'new-password',
}: Props) {
  const { control, getValues, setValue } = useFormContext();
  const [show, setShow] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const watchedValue = useWatch({ name, control });
  const previousValue = useRef(watchedValue ?? '');

  // Autofill writes the DOM value without updating the form, and Edge removes
  // its own reveal button. Copy that value so Show password still reveals it.
  const copyAutofill = useCallback(
    (input: HTMLInputElement | null) => {
      const domValue = input?.value ?? '';
      if (!domValue || domValue === (getValues(name) ?? '')) return;
      setValue(name, domValue, { shouldDirty: true, shouldValidate: true });
    },
    [getValues, name, setValue]
  );

  const setInputNode = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (!node) return undefined;

      const onAutoFill = (event: AnimationEvent) => {
        if (event.animationName === AUTOFILL_ANIMATION) copyAutofill(node);
      };

      node.addEventListener('animationstart', onAutoFill);
      return () => node.removeEventListener('animationstart', onAutoFill);
    },
    [copyAutofill]
  );

  useEffect(() => {
    const cleanup = setInputNode(inputRef.current);
    copyAutofill(inputRef.current);
    return cleanup;
  }, [copyAutofill, setInputNode]);

  useEffect(() => {
    const nextValue = watchedValue ?? '';
    if (previousValue.current && !nextValue) setShow(false);
    previousValue.current = nextValue;
  }, [watchedValue]);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          fullWidth
          label={label}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          error={!!error}
          helperText={error?.message}
          inputRef={inputRef}
          slotProps={{
            htmlInput: { autoCapitalize: 'none' },
            input: {
              sx: {
                '& input::-ms-reveal, & input::-ms-clear': {
                  display: 'none',
                },
              },
              endAdornment: (
                <InputAdornment position="end" sx={{ position: 'relative', zIndex: 1 }}>
                  <IconButton
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      copyAutofill(inputRef.current);
                    }}
                    onClick={() => setShow((current) => !current)}
                    edge="end"
                    aria-label={show ? 'Hide password' : 'Show password'}
                    aria-pressed={show}
                  >
                    <Iconify icon={show ? appIcons.eye : appIcons.eyeOff} width={24} height={24} />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
      )}
    />
  );
}
