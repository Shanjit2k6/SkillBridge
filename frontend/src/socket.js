import io from 'socket.io-client';
import { API_BASE_URL } from './api';

const socket = io(API_BASE_URL.replace('/api', ''), {
    transports: ['websocket'],
    autoConnect: true,
    reconnection: true
});

export default socket;
