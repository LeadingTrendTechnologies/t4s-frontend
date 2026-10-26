import { useContext, useEffect, useState } from 'react';
import { BinItem, Item } from 'src/@types/item';
import { InputBinManually } from './InputBinManually';
import { QrCodeReader } from './QrCodeReader';
import { useSnackbar } from 'notistack';
import { ItemDisplay } from './ItemDisplay';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { getInventory } from 'src/api/inventory';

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
      getInventory({ location: result, onlyInStock: true })
        .then((items) => {
          const binItems: BinItem[] = items
            .map((item: Item) => ({
                ...item,
                takeAmount: cart.find((cartItem: BinItem) => cartItem._id === item._id)?.takeAmount ?? 0,
                bin: result,
              }))
            .sort((a: Item, b: Item) => a.name.toLowerCase() > b.name.toLowerCase() ? 1 : -1);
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

      {items.length === 0 &&
        (shouldShowScanner ? (
          <QrCodeReader setData={setResult} showReader={setShouldShowScanner} />
        ) : (
          <InputBinManually setData={setResult} />
        ))}
    </>
  );
};
