import React, { FC, useEffect, useState } from 'react';
import { BinItem } from 'src/@types/item';
import { ItemDetailsWithDescription } from './ItemDetailsWithDescription';
import { ItemDetailsWithoutDescription } from './ItemDetailsWithoutDescription';
import { useTranslation } from 'react-i18next';

interface ItemDetailsProps {
  item: BinItem;
  updateTakeAmount: (amount: number, index: number) => void;
  index: number;
}

export const ItemDetails: FC<ItemDetailsProps> = (props) => {
  const { item, updateTakeAmount, index } = props;
  const { t } = useTranslation(['shopping']);

  const [amount, setAmount] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (item.takeAmount > 0) {
      setAmount(item.takeAmount.toString());
    }
  }, []);

  const onChange = (event: any) => {
    setAmount(event.target.value);
    if (event.target.value) {
      const newAmount = +event.target.value;
      updateTakeAmount(newAmount, index);
    } else {
      updateTakeAmount(0, index);
    }
  };

  const increaseAmount = () => {
    let numberAmount = +amount;
    numberAmount += 1;
    if (item.takeAmount < item.limit) {
      updateTakeAmount(numberAmount, index);
      setAmount(numberAmount.toString());
    }
  };

  const decreaseAmount = () => {
    let numberAmount = +amount;

    if (numberAmount !== 0) {
      numberAmount -= 1;
      updateTakeAmount(numberAmount, index);
      setAmount(numberAmount.toString());
    }
  };

  useEffect(() => {
    if (amount && +amount > item.limit) {
      setError(t('shopping:scanBin.selectItems.moreThanLimit'));
    } else {
      setError('');
    }
  }, [amount]);

  return (
    <>
      {item.description ? (
        <ItemDetailsWithDescription
          item={item}
          decreaseAmount={decreaseAmount}
          increaseAmount={increaseAmount}
          amount={amount}
          onChange={onChange}
          error={error}
        />
      ) : (
        <ItemDetailsWithoutDescription
          item={item}
          decreaseAmount={decreaseAmount}
          increaseAmount={increaseAmount}
          amount={amount}
          onChange={onChange}
          error={error}
        />
      )}

      <hr
        style={{
          border: '0',
          height: '0',
          borderTop: '2px solid rgba(0, 0, 0, 0.1)',
          borderBottom: '2px solid rgba(255, 255, 255, 0.3)',
          marginTop: '24px',
        }}
      />
    </>
  );
};
