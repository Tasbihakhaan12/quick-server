// ============================================================
// QuickServe — Firebase configuration
//
// 1. Go to https://console.firebase.google.com → Create a project
// 2. Project settings → General → "Your apps" → Web app (</>) → copy the config below
// 3. Build > Authentication > Sign-in method > enable "Email/Password"
// 4. Build > Firestore Database > Create database (start in test mode for the hackathon)
// 5. Paste your real keys into firebaseConfig below and reload the site
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  onAuthStateChanged, signOut, updateProfile
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-auth.js";
import {
  getFirestore, doc, setDoc, getDoc, getDocs, addDoc, updateDoc,
  collection, query, where, orderBy, serverTimestamp
} 


from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyB3Ml026LLjFn4rgaQrWvkRsGy3cZqgI60",
  authDomain: "auth-quick-server.firebaseapp.com",
  projectId: "auth-quick-server",
  storageBucket: "auth-quick-server.firebasestorage.app",
  messagingSenderId: "555496817177",
  appId: "1:555496817177:web:97745e149798c708622088",
  measurementId: "G-9FZ47CCGHJ"
};





// const firebaseConfig = {
//   apiKey: "YOUR_API_KEY",
//   authDomain: "YOUR_PROJECT.firebaseapp.com",
//   projectId: "YOUR_PROJECT_ID",
//   storageBucket: "YOUR_PROJECT.appspot.com",
//   messagingSenderId: "YOUR_SENDER_ID",
//   appId: "YOUR_APP_ID"
// };

// DEMO_MODE = true lets the whole app run instantly with no Firebase project
// (data is kept in the browser's localStorage instead of Firestore/Auth).
// Flip to false once you've pasted real keys above, so grading uses real Firebase.
export const DEMO_MODE = firebaseConfig.apiKey === "YOUR_API_KEY";

let app, auth, db;
if (!DEMO_MODE) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export {
  auth, db,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, updateProfile,
  doc, setDoc, getDoc, getDocs, addDoc, updateDoc, collection, query, where, orderBy, serverTimestamp
};
