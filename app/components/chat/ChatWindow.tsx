'use client';

import { useEffect, useState, useRef } from 'react';
import { apiClient } from '../../lib/api';
import { echo } from '../../lib/echo';
import { ChatMessage, User } from '../../lib/types';

interface ChatWindowProps {
  ticketId: number;
  currentUser: User;
}

export default function ChatWindow({ ticketId, currentUser }: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [realTimeEnabled, setRealTimeEnabled] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadMessages();
    if (echo) {
      setupWebSocket();
      setRealTimeEnabled(true);
    } else {
      console.warn('Real-time chat disabled. Using polling instead.');
      setRealTimeEnabled(false);
    }
    
    return () => {
      // Cleanup WebSocket connection if it exists
      if (echo) {
        echo.leave(`chat.ticket.${ticketId}`);
      }
    };
  }, [ticketId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const messagesData = await apiClient.getChatMessages(ticketId);
      setMessages(messagesData);
    } catch (error) {
      console.error('Failed to load messages:', error);
      setError('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const setupWebSocket = () => {
    try {
      // Join private channel for this ticket
      echo.private(`chat.ticket.${ticketId}`)
        .listen('.new.chat.message', (e: any) => {
          setMessages(prev => [...prev, e.chat]);
        })
        .error((error: any) => {
          console.error('WebSocket error:', error);
          setError('WebSocket connection failed');
        });
    } catch (error) {
      console.error('Failed to setup WebSocket:', error);
      setError('Failed to setup real-time connection');
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    setError('');
    try {
      await apiClient.sendChatMessage({
        ticket_id: ticketId,
        message: newMessage.trim()
      });
      setNewMessage('');
      
      // If real-time is disabled, reload messages to show the new one
      if (!realTimeEnabled) {
        setTimeout(() => loadMessages(), 500);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setError('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isOwnMessage = (senderId: number) => {
    return senderId === currentUser.id;
  };

  return (
    <div className="flex flex-col h-96 bg-white border border-gray-200 rounded-lg">
      {/* Chat Header */}
      <div className="bg-indigo-600 text-white px-4 py-3 rounded-t-lg">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Live Chat</h3>
          {!realTimeEnabled && (
            <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded">
              Polling Mode
            </span>
          )}
        </div>
        <p className="text-sm text-indigo-100">
          {realTimeEnabled ? 'Real-time support' : 'Basic chat (refresh to see new messages)'}
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 text-sm">
          {error}
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="text-center text-gray-500">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${isOwnMessage(message.sender_id) ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  isOwnMessage(message.sender_id)
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-800'
                }`}
              >
                {/* Sender Info */}
                {!isOwnMessage(message.sender_id) && (
                  <p className="text-xs font-semibold mb-1">
                    {message.sender?.name}
                    {message.sender?.role === 'admin' && (
                      <span className="ml-1 bg-purple-100 text-purple-800 px-1 py-0.5 rounded text-xs">
                        Admin
                      </span>
                    )}
                  </p>
                )}
                
                {/* Message */}
                <p className="text-sm">{message.message}</p>
                
                {/* Time */}
                <p
                  className={`text-xs mt-1 ${
                    isOwnMessage(message.sender_id)
                      ? 'text-indigo-200'
                      : 'text-gray-500'
                  }`}
                >
                  {formatTime(message.created_at)}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200 p-4">
        <form onSubmit={sendMessage} className="flex space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sending ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Send'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}