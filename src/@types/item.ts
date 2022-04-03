export interface Locations {
  [key: string]: number;
}

export interface Item {
  name: string;
  limit: number;
  retail: number;
  locations: Locations;
  description: string;
}
