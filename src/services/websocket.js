import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

let stompClient = null;

export const connectWebSocket = (userId, onMessage, onTyping) => {
    if (stompClient?.active) return;

    stompClient = new Client({
        webSocketFactory: () => new SockJS('http://localhost:8080/ws'), // ✅ SockJS required
        connectHeaders: {
            Authorization: `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
        },
        reconnectDelay: 3000,
        onConnect: () => {
            stompClient.subscribe(`/user/queue/messages`, (frame) => {
                const message = JSON.parse(frame.body);
                onMessage(message);
            });
             stompClient.subscribe(`/user/queue/typing`, (frame) => {
                const data = JSON.parse(frame.body);
                onTyping?.(data);
            });
        },
        onStompError: (frame) => console.error('STOMP error', frame),
        onDisconnect: () => console.log('WebSocket disconnected'),
    });

    stompClient.activate();
};

export const disconnectWebSocket = () => {
    stompClient?.deactivate();
    stompClient = null;
};

export const sendViaWebSocket = (receiverId, text) => {
    if (!stompClient?.active) return false;
    stompClient.publish({
        destination: '/app/chat.send',
        body: JSON.stringify({ receiverId, text }),
    });
    return true;
};

export const sendTypingIndicator = (receiverId) => {
    if (!stompClient?.active) return;
    stompClient.publish({
        destination: '/app/chat.typing',
        body: JSON.stringify({ receiverId }),
    });
};

export const isConnected = () => stompClient?.active ?? false;