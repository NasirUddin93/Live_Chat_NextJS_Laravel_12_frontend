import Pusher from 'pusher-js';
import Echo from 'laravel-echo';

// Get the app key from environment variables
const appKey = process.env.NEXT_PUBLIC_REVERB_APP_KEY;

// Check if we're in browser environment and app key exists
const isBrowser = typeof window !== 'undefined';
const hasAppKey = appKey && appKey !== '';

if (isBrowser && !hasAppKey) {
  console.warn('Pusher app key is missing. Real-time features will be disabled.');
  console.log('Current env vars:', {
    appKey: process.env.NEXT_PUBLIC_REVERB_APP_KEY,
    host: process.env.NEXT_PUBLIC_REVERB_HOST,
    port: process.env.NEXT_PUBLIC_REVERB_PORT
  });
}

let echoInstance: any = null;

if (isBrowser && hasAppKey) {
  try {
    // Create Pusher instance with proper configuration
    const pusher = new Pusher(appKey, {
      wsHost: process.env.NEXT_PUBLIC_REVERB_HOST || 'localhost',
      wsPort: parseInt(process.env.NEXT_PUBLIC_REVERB_PORT || '8080'),
      wssPort: parseInt(process.env.NEXT_PUBLIC_REVERB_PORT || '8080'),
      forceTLS: false,
      enabledTransports: ['ws', 'wss'],
      cluster: '', // Add empty cluster to avoid errors
    });

    // Create Echo instance
    echoInstance = new Echo({
      broadcaster: 'pusher',
      client: pusher,
      auth: {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      },
    });
  } catch (error) {
    console.error('Failed to initialize Echo:', error);
  }
}

export const echo = echoInstance;