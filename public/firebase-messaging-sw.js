importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

// Since we cannot use import.meta.env here, you MUST replace these with your actual keys
// in your production environment or use a script to inject them during build.
// For the sake of this implementation, we will try to intercept via URL params or hardcode if needed.
// IMPORTANT: Replace this config with your actual Firebase Project keys!
const firebaseConfig = {
  apiKey: "AIzaSyCPs-phVf7ntktQdeUuma1IzuFNrSJOCdk",
  authDomain: "noticeboard-dfdb4.firebaseapp.com",
  projectId: "noticeboard-dfdb4",
  storageBucket: "noticeboard-dfdb4.firebasestorage.app",
  messagingSenderId: "1091298784972",
  appId: "1:1091298784972:web:85743994729b70aecf7469"
};

try {
  firebase.initializeApp(firebaseConfig);
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage(function(payload) {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    
    const notificationTitle = payload.notification.title || "New Campus Notice";
    const notificationOptions = {
      body: payload.notification.body || "A new notice has been posted in your subscribed categories.",
      icon: '/vite.svg', // Default icon, update if needed
      data: payload.data
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
  });
} catch (error) {
  console.log('Firebase messaging service worker error:', error);
}
