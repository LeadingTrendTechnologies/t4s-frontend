import { Box } from '@mui/material';
import { useContext, useEffect, useRef, useState } from 'react';
import { BinItem, Item } from 'src/@types/item';
import { InputBinManually } from './InputBinManually';
import { QrCodeReader } from './QrCodeReader';
import { useSnackbar } from 'notistack';
import { ItemDisplay } from './ItemDisplay';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { getInventory } from 'src/api/inventory';
import { useTranslation } from 'react-i18next';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';

const isSameBin = (left?: string, right?: string) =>
  (left ?? '').toUpperCase() === (right ?? '').toUpperCase();

const parkedScannerSx = {
  position: 'absolute',
  width: 320,
  height: 320,
  overflow: 'hidden',
  opacity: 0,
  pointerEvents: 'none',
} as const;

const matchesScannedBin = (item: Item, location: string) => {
  if (!item.locationKeys?.length) {
    return true;
  }
  return item.locationKeys.some((key) => isSameBin(key, location));
};

const uniqueById = (items: Item[]) => {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item._id)) {
      return false;
    }
    seen.add(item._id);
    return true;
  });
};

const toBinItems = (inventory: Item[], location: string, cart: BinItem[]): BinItem[] =>
  uniqueById(inventory.filter((item) => matchesScannedBin(item, location)))
    .map((item: Item) => ({
      ...item,
      quantity:
        cart.find(
          (cartItem: BinItem) => cartItem._id === item._id && isSameBin(cartItem.bin, location)
        )?.quantity ?? 0,
      bin: location,
    }))
    .sort((a: Item, b: Item) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));

export const ScanBin = () => {
  const [result, setResult] = useState<string | null>('');
  const [shouldShowScanner, setShouldShowScanner] = useState(true);
  const [items, setItems] = useState<BinItem[]>([]);
  const requestId = useRef(0);
  const showingItems = useRef(false);

  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation(['shopping']);
  const { toggleScanner, cart } = useContext(ShoppingContext);
  const cartRef = useRef(cart);
  cartRef.current = cart;

  const closeDisplay = () => {
    showingItems.current = false;
    requestId.current += 1;
    toggleScanner(false);
    setItems([]);
    setResult('');
  };

  useEffect(() => {
    const location = result?.trim();
    if (!location || showingItems.current) {
      return;
    }

    const currentRequest = ++requestId.current;
    const cartAtScan = cartRef.current;

    getInventory({ location, onlyInStock: true })
      .then((inventory) => {
        if (currentRequest !== requestId.current || showingItems.current) {
          return;
        }

        const binItems = toBinItems(inventory, location, cartAtScan);
        if (binItems.length === 0) {
          enqueueSnackbar(t('shopping:scanBin.emptyBin'), { variant: 'error' });
          setResult('');
          return;
        }

        showingItems.current = true;
        setItems(binItems);
        setResult('');
      })
      .catch((err: unknown) => {
        if (currentRequest !== requestId.current || showingItems.current) {
          return;
        }
        if (!isConnectionError(err)) {
          enqueueSnackbar(getApiErrorMessage(err), { variant: 'error' });
        }
        setResult('');
      });
  }, [enqueueSnackbar, result, t]);

  return (
    <>
      <ItemDisplay open={!!items.length} onClose={closeDisplay} items={items} />

      <Box sx={items.length === 0 && shouldShowScanner ? { display: 'block' } : parkedScannerSx}>
        <QrCodeReader
          listening={items.length === 0}
          setData={setResult}
          showReader={setShouldShowScanner}
        />
      </Box>
      {items.length === 0 && !shouldShowScanner && <InputBinManually setData={setResult} />}
    </>
  );
};
