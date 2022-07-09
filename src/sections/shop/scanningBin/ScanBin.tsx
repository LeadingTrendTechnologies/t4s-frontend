import React, { useContext, useEffect, useState } from 'react';
import { BinItem } from 'src/@types/item';
import { getItemsInCart } from 'src/api/shopping';
import { InputBinManually } from './InputBinManually';
import { QrCodeReader } from './QrCodeReader';
import { useSnackbar } from 'notistack';
import { ItemDisplay } from './ItemDisplay';
import { ShoppingContext } from 'src/contexts/ShoppingContext';

export const ScanBin = () => {
  const [result, setResult] = useState<string | null>('');
  const [shouldShowScanner, setShouldShowScanner] = useState(true);
  const [items, setItems] = useState<BinItem[]>([]);

  const { enqueueSnackbar } = useSnackbar();
  const { toggleScanner } = useContext(ShoppingContext);

  const closeDisplay = () => {
    toggleScanner(false);
    setItems([]);
  };

  useEffect(() => {
    if (result) {
      getItemsInCart(result)
        .then((res) => {
          setItems(res.data);
        })
        .catch((err: any) => {
          enqueueSnackbar(err.message, { variant: 'error' });
        });
    }
  }, [result]);

  return (
    <>
      <ItemDisplay open={!!items.length} onClose={closeDisplay} items={items} />

      {shouldShowScanner ? (
        <QrCodeReader setData={setResult} showReader={setShouldShowScanner} />
      ) : (
        <InputBinManually setData={setResult} />
      )}
    </>
  );
};
