import { HOST_API } from './config';
import io from 'socket.io-client';

export const socket = io(HOST_API, {
  transports: ['websocket'],
});
