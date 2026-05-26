import { useEffect, useRef, useState, useCallback } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const WEBSOCKET_URL = 'http://localhost:8080/ws-renoxa';

export const useWebSocket = (roomId) => {
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  
  const stompClient = useRef(null);
  const subscriptionRef = useRef(null);
  const typingSubscriptionRef = useRef(null);

  const connect = useCallback(() => {
    const token = localStorage.getItem('renoxa_token');
    
    const client = new Client({
      brokerURL: WEBSOCKET_URL.replace('http', 'ws'), // Some setups prefer ws://
      webSocketFactory: () => new SockJS(WEBSOCKET_URL),
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      debug: (str) => console.log('STOMP: ' + str),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = (frame) => {
      console.log('Connected: ' + frame);
      setIsConnected(true);
      
      if (roomId) {
        subscribeToRoom(roomId, client);
      }
    };

    client.onStompError = (frame) => {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
      setIsConnected(false);
    };

    client.onDisconnect = () => {
      console.log('Disconnected');
      setIsConnected(false);
    };

    client.activate();
    stompClient.current = client;
  }, [roomId]);

  const subscribeToRoom = (id, client) => {
    if (!client || !client.connected) return;

    // Unsubscribe from previous if exists
    if (subscriptionRef.current) subscriptionRef.current.unsubscribe();
    if (typingSubscriptionRef.current) typingSubscriptionRef.current.unsubscribe();

    console.log(`Subscribing to room ${id}`);
    
    // Message subscription
    subscriptionRef.current = client.subscribe(`/topic/room/${id}`, (message) => {
      const newMessage = JSON.parse(message.body);
      setMessages((prev) => [...prev, newMessage]);
    });

    // Typing subscription
    typingSubscriptionRef.current = client.subscribe(`/topic/room/${id}/typing`, (message) => {
      const typingEvent = JSON.parse(message.body);
      setTypingUsers((prev) => {
        const others = prev.filter(u => u.username !== typingEvent.username);
        if (typingEvent.isTyping) {
          return [...others, typingEvent];
        }
        return others;
      });
    });

    // Join room event
    client.publish({
      destination: '/app/chat.join',
      body: JSON.stringify({ roomId: id })
    });
  };

  const sendMessage = useCallback((content, rId = roomId) => {
    if (stompClient.current && stompClient.current.connected) {
      stompClient.current.publish({
        destination: '/app/chat.send',
        body: JSON.stringify({ content, roomId: rId })
      });
    }
  }, [roomId]);

  const sendTyping = useCallback((isTyping, rId = roomId) => {
    if (stompClient.current && stompClient.current.connected) {
      stompClient.current.publish({
        destination: '/app/chat.typing',
        body: JSON.stringify({ roomId: rId, isTyping })
      });
    }
  }, [roomId]);

  useEffect(() => {
    connect();
    return () => {
      if (stompClient.current) {
        stompClient.current.deactivate();
      }
    };
  }, [connect]);

  // Handle room changes
  useEffect(() => {
    if (isConnected && roomId && stompClient.current) {
      setMessages([]); // Clear messages when switching rooms (optional, usually fetched from API)
      subscribeToRoom(roomId, stompClient.current);
    }
  }, [roomId, isConnected]);

  return {
    isConnected,
    messages,
    setMessages,
    typingUsers,
    sendMessage,
    sendTyping
  };
};
