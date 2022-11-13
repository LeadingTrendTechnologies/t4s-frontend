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

export interface ReservationDetails {
  time: string;
  date: string;
  id: string;
  eventId: string;
  spotId: string;
}

export interface UpdateReservation {
  reservationId: string;
  timeSlot: string;
  date: string;
  spotId: string;
  oldTimeSlot: string;
  eventId: string;
}
