// firebase-messaging-sw.js

// Import Firebase scripts (compat for service worker)
importScripts("https://www.gstatic.com/firebasejs/10.14.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.0/firebase-messaging-compat.js");

// Initialize Firebase in the service worker
firebase.initializeApp({
  apiKey: "AIzaSyBVgQIk_rQeKFW5vdibjEecRrehfMLxZrY",
  authDomain: "pragfix-572bc.firebaseapp.com",
  projectId: "pragfix-572bc",
  storageBucket: "pragfix-572bc.appspot.com",
  messagingSenderId: "877400008844",
  appId: "1:877400008844:web:cd3634833f0f218b0773a9",
  measurementId: "G-43Q70JSCNJ",
});

// Get messaging instance
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log("[firebase-messaging-sw.js] Received background message", payload);

  const notificationTitle =
    (payload.notification && payload.notification.title) || "PragFix";
  const notificationOptions = {
    body: (payload.notification && payload.notification.body) || "",
    icon: "/icon.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
