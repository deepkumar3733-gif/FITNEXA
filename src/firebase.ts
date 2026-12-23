import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBg2cdI0GPGIiPIv7tZpST4-Wfqbyjrmu4",
  authDomain: "fitnexa-f65d1.firebaseapp.com",
  projectId: "fitnexa-f65d1",
  storageBucket: "fitnexa-f65d1.firebasestorage.app",
  messagingSenderId: "709137420586",
  appId: "1:709137420586:web:562103093dc637e20c4e53",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);