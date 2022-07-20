export interface Locations {
  [key: string]: number;
}

export interface Item {
  _id: string;
  description: string;
  limit: number;
  name: string;
  retail: number;
  locations: Locations;
}

export interface BinItem extends Omit<Item, 'retail' | 'locations'> {
  takeAmount: number;
  bin: string;
}

export interface AddItem extends Item {
  isChecked: boolean;
}
