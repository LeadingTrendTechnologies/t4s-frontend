import { useContext, useEffect, useState } from 'react';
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
  const { toggleScanner, cart } = useContext(ShoppingContext);

  const closeDisplay = () => {
    toggleScanner(false);
    setItems([]);
  };

  useEffect(() => {
    if (result) {
      getItemsInCart(result)
        .then((res) => {
          const binItems = res.data
            .map((item: BinItem) => {
              const itemInCart = cart.find((cartItem: BinItem) => cartItem._id === item._id);
              if (itemInCart) {
                return itemInCart;
              }
              return item;
            })
            .sort((a: BinItem, b: BinItem) =>
              a.name.toLowerCase() > b.name.toLowerCase() ? 1 : -1
            );
          setItems(binItems);
        })
        .catch((err: any) => {
          enqueueSnackbar(err.message, { variant: 'error' });
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
