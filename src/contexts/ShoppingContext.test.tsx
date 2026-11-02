import { act, render, screen } from '@testing-library/react';
import { useContext, useEffect } from 'react';
import { BinItem } from 'src/@types/item';
import { ShoppingContextType } from 'src/@types/shopping';
import storageKeys from 'src/constants/storageKeys';
import { ShoppingContext, ShoppingProvider } from 'src/contexts/ShoppingContext';
import { buildBinItem, buildShopper } from 'src/test/shoppingFixtures';
import { reloadPage } from 'src/utils/reloadPage';
import { vi } from 'vitest';

vi.mock('src/utils/reloadPage', () => ({
  reloadPage: vi.fn(),
}));

function Probe({ onReady }: { onReady: (context: ShoppingContextType) => void }) {
  const context = useContext(ShoppingContext);

  useEffect(() => {
    onReady(context);
  });

  return (
    <>
      <div data-testid="cart">{JSON.stringify(context.cart)}</div>
      <div data-testid="shopper">{JSON.stringify(context.shopper)}</div>
      <div data-testid="scanner">{String(context.showScanner)}</div>
    </>
  );
}

function renderShopping() {
  let context = null as unknown as ShoppingContextType;

  render(
    <ShoppingProvider>
      <Probe
        onReady={(value) => {
          context = value;
        }}
      />
    </ShoppingProvider>
  );

  return {
    get context() {
      return context;
    },
    cart(): BinItem[] {
      return JSON.parse(screen.getByTestId('cart').textContent || '[]');
    },
    shopper() {
      return JSON.parse(screen.getByTestId('shopper').textContent || 'null');
    },
  };
}

describe('ShoppingContext', () => {
  it('updateCart_newItemWithQuantity_addsLine', async () => {
    const view = renderShopping();
    const item = buildBinItem({ quantity: 2 });

    await act(async () => {
      view.context.updateCart([item]);
    });

    expect(view.cart()).toEqual([item]);
    expect(JSON.parse(localStorage.getItem(storageKeys.cart) || '[]')).toEqual([item]);
  });

  it('updateCart_existingLineQuantityZero_removesLine', async () => {
    const view = renderShopping();
    const item = buildBinItem({ quantity: 2 });

    await act(async () => {
      view.context.updateCart([item]);
    });
    await act(async () => {
      view.context.updateCart([{ ...item, quantity: 0 }]);
    });

    expect(view.cart()).toEqual([]);
  });

  it('updateCart_sameItemDifferentBins_keepsBothLines', async () => {
    const view = renderShopping();
    const aisle = buildBinItem({ bin: 'A1', quantity: 1 });
    const otherAisle = buildBinItem({ bin: 'B2', quantity: 2 });

    await act(async () => {
      view.context.updateCart([aisle]);
    });
    await act(async () => {
      view.context.updateCart([otherAisle]);
    });

    expect(view.cart()).toEqual([otherAisle, aisle]);
  });

  it('updateCart_sameItemAndBinDifferentCase_replacesLine', async () => {
    const view = renderShopping();

    await act(async () => {
      view.context.updateCart([buildBinItem({ bin: 'A1', quantity: 1 })]);
    });
    await act(async () => {
      view.context.updateCart([buildBinItem({ bin: 'a1', quantity: 3 })]);
    });

    expect(view.cart()).toEqual([expect.objectContaining({ bin: 'a1', quantity: 3 })]);
  });

  it('deleteItem_matchingIdAndBin_removesOnlyThatLine', async () => {
    const view = renderShopping();
    const aisle = buildBinItem({ bin: 'A1', quantity: 1 });
    const otherAisle = buildBinItem({ bin: 'B2', quantity: 2, name: 'Markers' });

    await act(async () => {
      view.context.updateCart([aisle, otherAisle]);
    });
    await act(async () => {
      view.context.deleteItem(aisle._id, 'A1');
    });

    expect(view.cart()).toEqual([otherAisle]);
  });

  it('deleteItem_unknownId_leavesCartUnchanged', async () => {
    const view = renderShopping();
    const item = buildBinItem();

    await act(async () => {
      view.context.updateCart([item]);
    });
    await act(async () => {
      view.context.deleteItem('missing-item', item.bin);
    });

    expect(view.cart()).toEqual([item]);
  });

  it('startTimer_noStoredTimer_setsAboutThirtyMinutes', async () => {
    const view = renderShopping();
    const before = Date.now();

    await act(async () => {
      view.context.startTimer();
    });

    const stored = JSON.parse(localStorage.getItem(storageKeys.timer) || 'null');
    const deadline = new Date(stored).getTime();
    expect(deadline).toBeGreaterThan(before + 29 * 60 * 1000);
    expect(deadline).toBeLessThan(before + 31 * 60 * 1000);
  });

  it('startTimer_storedTimer_reusesIt', async () => {
    const deadline = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    localStorage.setItem(storageKeys.timer, JSON.stringify(deadline));
    const view = renderShopping();

    await act(async () => {
      view.context.startTimer();
    });
    await act(async () => {
      view.context.startTimer();
    });

    expect(localStorage.getItem(storageKeys.timer)).toBe(JSON.stringify(deadline));
  });

  it('startTimer_expiredStoredTimer_keepsDeadlineAndHidesScanner', async () => {
    const deadline = new Date(Date.now() - 60 * 1000).toISOString();
    localStorage.setItem(storageKeys.timer, JSON.stringify(deadline));
    const view = renderShopping();

    expect(screen.getByTestId('scanner')).toHaveTextContent('false');

    await act(async () => {
      view.context.startTimer();
    });

    expect(localStorage.getItem(storageKeys.timer)).toBe(JSON.stringify(deadline));
    expect(screen.getByTestId('scanner')).toHaveTextContent('false');
    expect(reloadPage).not.toHaveBeenCalled();
  });

  it('startTimer_deadlineReached_closesScannerAndReloads', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-01T12:00:00.000Z'));

    try {
      const view = renderShopping();

      await act(async () => {
        view.context.startTimer();
      });
      await act(async () => {
        await vi.advanceTimersByTimeAsync(30 * 60 * 1000);
      });

      expect(reloadPage).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId('scanner')).toHaveTextContent('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('clearShoppingData_activeSession_clearsCartShopperAndTimer', async () => {
    const view = renderShopping();

    await act(async () => {
      view.context.setShopper(buildShopper());
    });
    await act(async () => {
      view.context.updateCart([buildBinItem()]);
    });
    await act(async () => {
      view.context.startTimer();
    });
    await act(async () => {
      view.context.clearShoppingData();
    });

    expect(view.cart()).toEqual([]);
    expect(view.shopper()).toBeNull();
    expect(JSON.parse(localStorage.getItem(storageKeys.cart) || 'null')).toEqual([]);
    expect(JSON.parse(localStorage.getItem(storageKeys.shopper) || 'null')).toBeNull();
    expect(JSON.parse(localStorage.getItem(storageKeys.timer) || 'null')).toBeNull();
  });
});
