import { getToken, onMessage } from 'firebase/messaging';
import { messaging, db } from './config';
import { doc, setDoc } from 'firebase/firestore';

// Call this function when the user subscribes to category notifications
export const subscribeToNotifications = async (categories) => {
  if (!messaging) {
    console.error('Firebase messaging is not supported in this browser.');
    return null;
  }

  try {
    // Request permission if not already granted
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      throw new Error('Notification permission denied.');
    }

    // Get the FCM token
    const token = await getToken(messaging, {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY
    });

    if (token) {
      console.log('Firebase messaging token retrieved:', token);
      
      // Save or update the token & categories to Firestore
      await setDoc(doc(db, 'subscribers', token), {
        token: token,
        subscribedCategories: categories,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      return token;
    } else {
      console.log('No registration token available. Request permission to generate one.');
      return null;
    }
  } catch (err) {
    console.error('An error occurred while retrieving token. ', err);
    throw err;
  }
};

// Listen for messages when the app is in the foreground
export const onForegroundMessage = (callback) => {
  if (!messaging) return () => {};
  return onMessage(messaging, (payload) => {
      console.log('Message received. ', payload);
      callback(payload);
  });
};
