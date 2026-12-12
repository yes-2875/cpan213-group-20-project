// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from 'firebase/firestore';

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCWe1I9fmoydnXkAoQRrvS80A3k0hIb2mc",
  authDomain: "mirza-expo.firebaseapp.com",
  projectId: "mirza-expo",
  storageBucket: "mirza-expo.firebasestorage.app",
  messagingSenderId: "944457377500",
  appId: "1:944457377500:web:ff349ab76175257e8e3619"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);