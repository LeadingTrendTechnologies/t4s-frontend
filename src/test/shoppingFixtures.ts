import { vi } from 'vitest';
import { BinItem, Item } from 'src/@types/item';
import { Shopper, ShoppingContextType } from 'src/@types/shopping';

export const buildItem = (overrides: Partial<Item> = {}): Item => ({
  _id: 'item-1',
  name: 'Pencils',
  description: 'A box of pencils',
  minimum: 0,
  limit: 2,
  locationKeys: ['A1'],
  amount: 10,
  ...overrides,
});

export const buildBinItem = (overrides: Partial<BinItem> = {}): BinItem => ({
  _id: 'item-1',
  name: 'Pencils',
  description: 'A box of pencils',
  limit: 2,
  quantity: 1,
  bin: 'A1',
  ...overrides,
});

export const buildShopper = (overrides: Partial<Shopper> = {}): Shopper => ({
  shopperId: 'AB12',
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@school.edu',
  grade: '5',
  school: 'Test School',
  classLoad: 4,
  ...overrides,
});

export const buildShoppingContext = (
  overrides: Partial<ShoppingContextType> = {}
): ShoppingContextType => ({
  cart: [],
  timer: null,
  shopper: null,
  showScanner: true,
  setShopper: vi.fn(),
  updateCart: vi.fn(),
  deleteItem: vi.fn(),
  toggleScanner: vi.fn(),
  startTimer: vi.fn(),
  endTimer: vi.fn(),
  clearShoppingData: vi.fn(),
  ...overrides,
});
