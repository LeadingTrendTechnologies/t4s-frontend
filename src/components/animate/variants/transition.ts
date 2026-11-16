// @types
import { TranEnterType, TranExitType } from '../type';

// ----------------------------------------------------------------------

export const varTranEnter = (props?: TranEnterType) => {
  const duration = props?.durationIn || 0.64;
  const ease: [number, number, number, number] | NonNullable<TranEnterType['easeIn']> =
    props?.easeIn || [0.43, 0.13, 0.23, 0.96];

  return { duration, ease };
};

export const varTranExit = (props?: TranExitType) => {
  const duration = props?.durationOut || 0.48;
  const ease: [number, number, number, number] | NonNullable<TranExitType['easeOut']> =
    props?.easeOut || [0.43, 0.13, 0.23, 0.96];

  return { duration, ease };
};
