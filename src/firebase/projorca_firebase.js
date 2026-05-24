import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCqUAXYO6p4AC_Raqc1eyCWp5yuDGMAUmw",
  authDomain: "projorca-a6834.firebaseapp.com",
  projectId: "projorca-a6834",
  storageBucket: "projorca-a6834.firebasestorage.app",
  messagingSenderId: "587520818919",
  appId: "1:587520818919:web:7791348446db694a5eac42",
  measurementId: "G-07QGWSS3WZ"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);

export default app;