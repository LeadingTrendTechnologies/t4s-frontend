import { useEffect } from 'react';
// form
import { Controller, UseFormReturn } from 'react-hook-form';
// @mui
import { OutlinedInput, Stack } from '@mui/material';

// ----------------------------------------------------------------------

interface VerifyCodeFormProps {
  methods: UseFormReturn<
    {
      code1: string;
      code2: string;
      code3: string;
      code4: string;
    },
    any
  >;
  onMaxInputHit?: (code: string) => void;
  disabled?: boolean;
}

type ValueNames = 'code1' | 'code2' | 'code3' | 'code4';

const VerifyCodeForm: React.FC<VerifyCodeFormProps> = (props) => {
  const { methods, onMaxInputHit, disabled = false } = props;

  const { watch, control, setValue } = methods;

  const values = watch();

  useEffect(() => {
    document.addEventListener('paste', handlePasteClipboard);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePasteClipboard = (event: ClipboardEvent) => {
    let data: string | string[] = event?.clipboardData?.getData('Text') || '';

    data = data.split('');

    [].forEach.call(document.querySelectorAll('#field-code'), (node: any, index) => {
      node.value = data[index];
      const fieldIndex = `code${index + 1}`;
      setValue(fieldIndex as ValueNames, data[index]);
    });
  };

  const handleChangeWithNextField = (
    event: React.ChangeEvent<HTMLInputElement>,
    handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  ) => {
    const { maxLength, value, name } = event.target;
    const fieldIndex = name.replace('code', '');

    const fieldIntIndex = Number(fieldIndex);

    if (fieldIntIndex === 4 && value && onMaxInputHit) {
      const code = methods.getValues();
      onMaxInputHit(`${Object.values(code).join('')}${value}`);
    }

    if (value.length >= maxLength) {
      if (fieldIntIndex < 4) {
        const nextfield = document.querySelector(`input[name=code${fieldIntIndex + 1}]`);

        if (nextfield !== null) {
          (nextfield as HTMLElement).focus();
        }
      }
    }

    handleChange(event);
  };

  return (
    <form style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Stack direction="row" spacing={2} justifyContent="center">
        {Object.keys(values).map((name, index) => (
          <Controller
            key={name}
            name={`code${index + 1}` as ValueNames}
            control={control}
            render={({ field }) => (
              <OutlinedInput
                {...field}
                id="field-code"
                type="tel"
                disabled={disabled}
                autoFocus={index === 0}
                placeholder="-"
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  handleChangeWithNextField(event, field.onChange)
                }
                inputProps={{
                  maxLength: 1,
                  sx: {
                    p: 0,
                    textAlign: 'center',
                    width: { xs: 36, sm: 40 },
                    height: { xs: 36, sm: 40 },
                  },
                }}
              />
            )}
          />
        ))}
      </Stack>
    </form>
  );
};
export default VerifyCodeForm;
