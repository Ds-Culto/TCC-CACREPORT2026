// ===== FIREBASE CONFIGURATION =====
// Firebase Spark (gratuito): Authentication + Cloud Firestore.
// Não utiliza Cloud Storage nem Cloud Functions nesta versão.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged, updateProfile, sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-auth.js";
import {
  getFirestore, collection, addDoc, serverTimestamp, doc, setDoc, getDoc,
  updateDoc, deleteDoc, getDocs, query, orderBy, limit, where, increment
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyADzbqsWVivZkwJb267zjUL_gEq4hJdmxA",
  authDomain: "denuncie-aqui.firebaseapp.com",
  projectId: "denuncie-aqui",
  storageBucket: "denuncie-aqui.firebasestorage.app",
  messagingSenderId: "156713413504",
  appId: "1:156713413504:web:96a7837ba63cef57a4af65",
  measurementId: "G-3L79GZH4DH"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export {
  auth, db,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  onAuthStateChanged, updateProfile, sendPasswordResetEmail,
  collection, addDoc, serverTimestamp, doc, setDoc, getDoc, updateDoc, deleteDoc,
  getDocs, query, orderBy, limit, where, increment
};
