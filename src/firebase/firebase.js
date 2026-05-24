import { initializeApp }
  from "firebase/app";

import {
  getFirestore
} from "firebase/firestore";

import {
  getAuth
} from "firebase/auth";

const firebaseConfig = {

  apiKey:
    "AIzaSyCOkZZsaQINQHFk_IVLJQpMj1N9K191SIA",

  authDomain:
    "grupo-orca.firebaseapp.com",

  projectId:
    "grupo-orca",

  storageBucket:
    "grupo-orca.firebasestorage.app",

  messagingSenderId:
    "906344155042",

  appId:
    "1:906344155042:web:a8e977e10a3a64074394fb",

  measurementId:
    "G-Y1GMZW3KYN"

};

const app =
  initializeApp(
    firebaseConfig
  );

export const db =
  getFirestore(app);

export const auth =
  getAuth(app);

export default app;