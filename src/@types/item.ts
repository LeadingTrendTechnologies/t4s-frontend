export interface Locations {
  [key: string]: number;
}

export interface Item {
  _id: string;
  name: string;
  description: string;
  minimum: number;
  limit: number;
  locationKeys: string[];
  amount: number;
  retail?: string;
  locations?: Locations;
  need?: boolean;
}

export interface BinItem extends Omit<Item, 'retail' | 'locations' | 'minimum' | 'need' | 'locationKeys' | 'amount'> {
  takeAmount: number;
  bin: string;
}

export interface AddItem extends Item {
  isChecked: boolean;
}

export interface AdminInputItem extends Omit<Item, 'limit' | 'retail' | 'minimum' | 'locationKeys' | 'amount'> {
  minimum: number | null;
  limit: number | null;
  retail: number | null;
}
