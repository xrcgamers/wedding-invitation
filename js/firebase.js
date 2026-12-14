// 1. Create a Firebase project at https://console.firebase.google.com
// 2. Register a Web app and paste its configuration below.
// 3. Enable Firestore Database and Email/Password Authentication.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA6jQSGcFA_EWxM8r-G_twUDPF3ox9zB1Q",
  authDomain: "wedding-invitation-fc2d6.firebaseapp.com",
  projectId: "wedding-invitation-fc2d6",
  storageBucket: "wedding-invitation-fc2d6.firebasestorage.app",
  messagingSenderId: "658592191099",
  appId: "1:658592191099:web:58ad1a230d025f4dcb48de"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
