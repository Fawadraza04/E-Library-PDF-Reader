// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDOteSJ-NSXgynYCbluMq3bseKaD0YFrH4",
  authDomain: "e-library-f406b.firebaseapp.com",
  projectId: "e-library-f406b",
  storageBucket: "e-library-f406b.appspot.com",
  messagingSenderId: "979342038898",
  appId: "1:979342038898:web:13f873f7ed9b6a836dafeb",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { app, auth, googleProvider };
