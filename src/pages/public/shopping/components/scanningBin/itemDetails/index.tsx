import React, { FC, useEffect, useState } from 'react';
import { BinItem } from 'src/@types/item';
import { ItemDetailsWithDescription } from './ItemDetailsWithDescription';
import { ItemDetailsWithoutDescription } from './ItemDetailsWithoutDescription';
import { useTranslation } from 'react-i18next';

interface ItemDetailsProps {
  item: BinItem;
  updateTakeAmount: (amount: number, index: number, id: string) => void;
  index: number;
  displayDescription?: boolean;
  displayLimit?: boolean;
}

export const ItemDetails: FC<ItemDetailsProps> = (props) => {
  const { item, updateTakeAmount, index, displayDescription = true, displayLimit = true } = props;
  const { t } = useTranslation(['shopping']);

  const [amount, setAmount] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (item.takeAmount > 0) {
      setAmount(item.takeAmount.toString());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onChange = (event: any) => {
    setAmount(event.target.value);
    if (event.target.value) {
      const newAmount = +event.target.value;
      updateTakeAmount(newAmount, index, item._id);
    } else {
      updateTakeAmount(0, index, item._id);
    }
  };

  const increaseAmount = () => {
    let numberAmount = +amount;
    numberAmount += 1;
    if (!displayLimit || item.takeAmount < item.limit) {
      updateTakeAmount(numberAmount, index, item._id);
      setAmount(numberAmount.toString());
    }
  };

  const decreaseAmount = () => {
    let numberAmount = +amount;

    if (numberAmount !== 0) {
      numberAmount -= 1;
      updateTakeAmount(numberAmount, index, item._id);
      setAmount(numberAmount.toString());
    }
  };

  useEffect(() => {
    if (displayLimit && amount && +amount > item.limit) {
      setError(t('shopping:scanBin.selectItems.moreThanLimit'));
    } else {
      setError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amount]);

  return (
    <>
      {item.description && displayDescription ? (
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
          displayLimit={displayLimit}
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
