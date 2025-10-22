// firebase/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore, initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBpgg52crO9bJWUr-ezdJOCVz_VPTePvqY",
  authDomain: "user-app-f63e5.firebaseapp.com",
  projectId: "user-app-f63e5",
  storageBucket: "user-app-f63e5.firebasestorage.app",
  messagingSenderId: "482907444737",
  appId: "1:482907444737:web:c6a2c8b1d90a4cf1529200",
};

const app = initializeApp(firebaseConfig);

// --- IMPORTANT for React Native ---
initializeFirestore(app, { experimentalAutoDetectLongPolling: true, useFetchStreams: false });
export const db = getFirestore(app);