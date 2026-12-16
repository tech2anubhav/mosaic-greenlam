import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBE65evVbFPOwxBJYyslqe4qbK8xSpLV_4",

  authDomain: "greenlam-d9ba4.firebaseapp.com",

  databaseURL: "https://greenlam-d9ba4-default-rtdb.firebaseio.com",

  projectId: "greenlam-d9ba4",

  storageBucket: "greenlam-d9ba4.appspot.com",

  messagingSenderId: "986871039317",

  appId: "1:986871039317:web:76ef1997725f5aaa4d5bdc",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
export const auth = getAuth(app);

export default db;
