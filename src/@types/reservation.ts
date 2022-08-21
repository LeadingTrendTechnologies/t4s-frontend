import { Shopper } from './shopping';

export interface ReservationBody extends Omit<Shopper, '_id'> {
  eventId: string;
  spotId: string;
  timeSlot: string;
}

export interface Reservation extends ReservationBody {
  eventId: string;
  spotId: string;
  timeSlot: string;
  _id: string;
}
