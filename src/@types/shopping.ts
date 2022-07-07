import { ActionMap } from './auth';

export interface Item {
  amount: number;
  id: string;
  name: string;
  bin: string;
}

export type Shopper = {
  classLoad: number;
  email: string;
  firstName: string;
  grade: string;
  _id: string;
  lastName: string;
  school: string;
  userId: string;
};

export interface ShoppingState {
  cart: Item[];
  timer: TimerState | null;
  shopper: Shopper | null;
  showScanner: boolean;
}

export interface TimerState {
  minutes: number;
  seconds: number;
}

export interface ShoppingContextType extends ShoppingState {
  setShopper: (shopper: Shopper) => void;
  updateCart: (items: Item[]) => void;
  toggleScanner: (showScanner: boolean) => void;
  startTimer: () => void;
  endTimer: () => void;
}

export enum Types {
  SET_SHOPPER = 'SET_SHOPPER',
  SET_TIME = 'SET_TIME',
  SET_CART = 'SET_CART',
  TOGGLE_SCANNER = 'TOGGLE_SCANNER',
}

export type ShoppingPayload = {
  [Types.SET_SHOPPER]: {
    shopper: Shopper | null;
  };
  [Types.SET_TIME]: {
    timer: TimerState | null;
  };
  [Types.SET_CART]: {
    cart: Item[];
  };
  [Types.TOGGLE_SCANNER]: {
    showScanner: boolean;
  };
};

export type ShoppingActions = ActionMap<ShoppingPayload>[keyof ActionMap<ShoppingPayload>];
