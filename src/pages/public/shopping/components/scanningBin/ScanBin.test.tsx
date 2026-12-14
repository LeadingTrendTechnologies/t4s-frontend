import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactNode, useContext } from 'react';
import { getInventory } from 'src/api/inventory';
import storageKeys from 'src/constants/storageKeys';
import { ShoppingContext, ShoppingProvider } from 'src/contexts/ShoppingContext';
import { enqueueSnackbar } from 'src/test/registerMocks';
import { buildBinItem, buildItem } from 'src/test/shoppingFixtures';
import { vi } from 'vitest';
import { ScanBin } from './ScanBin';
import { MISSED_FRAMES_BEFORE_RESET } from './QrCodeReader';

const qr = vi.hoisted(() => ({
  onScan: undefined as undefined | ((data: string | null) => void),
  failStart: false,
  starts: [] as Array<{ fps?: number; disableFlip?: boolean }>,
}));

vi.mock('html5-qrcode', () => ({
  Html5Qrcode: class {
    private running = false;

    start(
      _camera: unknown,
      config: { fps?: number; disableFlip?: boolean },
      onSuccess: (decodedText: string) => void,
      onError: () => void
    ) {
      qr.starts.push(config);
      if (qr.failStart) {
        return Promise.reject(new Error('camera unavailable'));
      }
      this.running = true;
      qr.onScan = (data: string | null) => {
        if (data) {
          onSuccess(data);
        } else {
          onError();
        }
      };
      return Promise.resolve();
    }

    stop() {
      if (!this.running) {
        throw 'Cannot stop, scanner is not running or paused.';
      }
      this.running = false;
      return Promise.resolve();
    }
  },
}));

vi.mock('src/api/inventory', () => ({
  getInventory: vi.fn(),
}));

const OpenScanner = () => {
  const { toggleScanner } = useContext(ShoppingContext);
  return (
    <button type="button" onClick={() => toggleScanner(true)}>
      open-scanner
    </button>
  );
};

const renderScanner = (ui: ReactNode = <ScanBin />) =>
  render(
    <ShoppingProvider>
      <OpenScanner />
      {ui}
    </ShoppingProvider>
  );

const scan = async (code: string | null) => {
  await waitFor(() => expect(qr.onScan).toBeTypeOf('function'));
  await act(async () => {
    qr.onScan?.(code);
  });
};

const leaveFrame = async () => {
  for (let frame = 0; frame < MISSED_FRAMES_BEFORE_RESET; frame += 1) {
    await scan(null);
  }
};

const closeBin = async () => {
  await userEvent.click(document.getElementById('close-bin-search')!);
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
};

const reopenScanner = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'open-scanner' }));
};

describe('ScanBin', () => {
  beforeEach(() => {
    vi.mocked(getInventory).mockReset();
    qr.onScan = undefined;
    qr.failStart = false;
    qr.starts = [];
  });

  it('start_cameraUnavailable_showsManualEntry', async () => {
    qr.failStart = true;
    renderScanner();

    expect(await screen.findByText('shopping:scanBin.unableToLoadScanner')).toBeInTheDocument();
  });

  it('getInventory_itemsInStock_opensDialogWithBinQuantity', async () => {
    localStorage.setItem(
      storageKeys.cart,
      JSON.stringify([
        buildBinItem({ bin: 'A1', quantity: 3 }),
        buildBinItem({ bin: 'B2', quantity: 9 }),
      ])
    );
    vi.mocked(getInventory).mockResolvedValue([buildItem({ name: 'Pencils' })]);
    renderScanner();

    await scan('A1');

    await waitFor(() => expect(screen.getByRole('spinbutton')).toHaveValue(3));
    expect(getInventory).toHaveBeenCalledWith({ location: 'A1', onlyInStock: true });
  });

  it('getInventory_emptyBin_showsErrorAndAllowsSameLocationAgain', async () => {
    vi.mocked(getInventory).mockResolvedValue([]);
    renderScanner();

    await scan('A1');
    await waitFor(() =>
      expect(enqueueSnackbar).toHaveBeenCalledWith('shopping:scanBin.emptyBin', { variant: 'error' })
    );

    await leaveFrame();
    await scan('A1');

    await waitFor(() => expect(getInventory).toHaveBeenCalledTimes(2));
  });

  it('getInventory_requestFails_showsErrorAndAllowsRetry', async () => {
    vi.mocked(getInventory).mockRejectedValue(new Error('Bin lookup failed'));
    renderScanner();

    await scan('A1');
    await waitFor(() =>
      expect(enqueueSnackbar).toHaveBeenCalledWith('Bin lookup failed', { variant: 'error' })
    );

    await leaveFrame();
    await scan('A1');

    await waitFor(() => expect(getInventory).toHaveBeenCalledTimes(2));
  });

  it('getInventory_slowerEarlierResponse_doesNotReplaceLaterBin', async () => {
    const pending: Record<string, (items: ReturnType<typeof buildItem>[]) => void> = {};
    vi.mocked(getInventory).mockImplementation(
      ({ location } = {}) =>
        new Promise((resolve) => {
          pending[location || ''] = resolve;
        })
    );
    renderScanner();

    await scan('A1');
    await waitFor(() => expect(pending.A1).toEqual(expect.any(Function)));
    await scan('B2');
    await waitFor(() => expect(pending.B2).toEqual(expect.any(Function)));
    await act(async () => {
      pending.B2([buildItem({ _id: 'markers', name: 'Markers', locationKeys: ['B2'] })]);
      pending.A1([buildItem({ _id: 'pencils', name: 'Pencils', locationKeys: ['A1'] })]);
    });

    expect(await screen.findByText('Markers')).toBeInTheDocument();
    expect(screen.queryByText('Pencils')).not.toBeInTheDocument();
  });

  it('onScan_sameCodeStillInFrame_doesNotFetchAgain', async () => {
    let resolveInventory: (items: ReturnType<typeof buildItem>[]) => void = () => undefined;
    vi.mocked(getInventory).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveInventory = resolve;
        })
    );
    renderScanner();

    await scan('A1');
    await scan('A1');
    expect(getInventory).toHaveBeenCalledTimes(1);

    await scan(null);
    await scan('A1');
    expect(getInventory).toHaveBeenCalledTimes(1);

    resolveInventory([]);
    await waitFor(() => expect(enqueueSnackbar).toHaveBeenCalled());
    await leaveFrame();
    await scan('A1');
    await waitFor(() => expect(getInventory).toHaveBeenCalledTimes(2));
  });

  it('getInventory_prefixAndDuplicateRows_keepsTypedAmount', async () => {
    vi.mocked(getInventory).mockResolvedValue([
      buildItem({ _id: 'pencils', name: 'Pencils', locationKeys: ['A1'], limit: 5 }),
      buildItem({ _id: 'pencils', name: 'Pencils duplicate', locationKeys: ['A1'], limit: 5 }),
      buildItem({ _id: 'rulers', name: 'Rulers', locationKeys: ['A10'], limit: 5 }),
    ]);
    renderScanner();

    await scan('A1');

    await waitFor(() => expect(screen.getAllByRole('spinbutton')).toHaveLength(1));
    expect(screen.getByText('Pencils')).toBeInTheDocument();
    expect(screen.queryByText('Rulers')).not.toBeInTheDocument();
    expect(screen.queryByText('Pencils duplicate')).not.toBeInTheDocument();

    await userEvent.type(screen.getByRole('spinbutton'), '2');
    expect(screen.getByRole('spinbutton')).toHaveValue(2);

    await act(async () => {
      qr.onScan?.('A1');
    });

    expect(screen.getByRole('spinbutton')).toHaveValue(2);
    expect(screen.queryByText('Rulers')).not.toBeInTheDocument();
    expect(getInventory).toHaveBeenCalledTimes(1);
  });

  it('start_scannerVisible_disablesFlipAndScansTenTimesASecond', async () => {
    renderScanner();

    await waitFor(() => expect(qr.starts.length).toBeGreaterThan(0));
    expect(qr.starts.at(-1)).toEqual({ fps: 10, disableFlip: true });
  });

  it('onScan_lowercaseCode_requestsUppercaseLocation', async () => {
    vi.mocked(getInventory).mockResolvedValue([buildItem()]);
    renderScanner();

    await scan(' a1 ');

    await waitFor(() =>
      expect(getInventory).toHaveBeenCalledWith({ location: 'A1', onlyInStock: true })
    );
  });

  it('getInventory_dialogCloses_scansTheNextLocation', async () => {
    vi.mocked(getInventory).mockResolvedValue([buildItem({ name: 'Pencils' })]);
    renderScanner();

    await scan('A1');
    expect(await screen.findByText('Pencils')).toBeInTheDocument();
    expect(qr.onScan).toBeTypeOf('function');
    expect(qr.starts).toHaveLength(1);

    await scan('B2');
    expect(getInventory).toHaveBeenCalledTimes(1);

    await closeBin();
    expect(qr.onScan).toBeTypeOf('function');
    expect(qr.starts).toHaveLength(1);

    vi.mocked(getInventory).mockResolvedValue([
      buildItem({ _id: 'markers', name: 'Markers', locationKeys: ['B2'] }),
    ]);
    await scan('B2');

    expect(await screen.findByText('Markers')).toBeInTheDocument();
    expect(getInventory).toHaveBeenCalledWith({ location: 'B2', onlyInStock: true });
  });

  it('onScan_sameCodeAfterDialogCloses_fetchesAgain', async () => {
    vi.mocked(getInventory).mockResolvedValue([buildItem({ name: 'Pencils' })]);
    renderScanner();

    await scan('A1');
    expect(await screen.findByText('Pencils')).toBeInTheDocument();

    await closeBin();
    await reopenScanner();
    await scan('A1');

    await waitFor(() => expect(getInventory).toHaveBeenCalledTimes(2));
  });
});
