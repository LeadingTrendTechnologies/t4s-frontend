export interface Shopper {
  shopperId: string;
  firstName: string;
  lastName?: string;
  grade?: string;
  classLoad?: number;
  school?: string;
  email?: string;
  _id?: string;
};

export interface ShopperRequestBody extends Omit<Shopper, '_id' | 'shopperId' | 'createdAt' | 'updatedAt' | '__v'> {}

export interface ShopperReservation {
  name: string;
  start: string;
  end: string;
  timeSlot: string;
  eventId: string;
}

export interface ShopperReservationsResponse {
  firstName: string;
  reservations: ShopperReservation[];
}
