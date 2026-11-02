import { Shopper } from './shopping';

export interface ReservationBody extends Omit<Shopper, '_id'> {
  eventId: string;
  spotId: string;
  timeSlot: string;
}

