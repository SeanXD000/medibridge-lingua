import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDEp3yT9AN1uqg1-2PnJ_ywlmLm8VX1MJM',
  authDomain: 'medibridge-lingua.firebaseapp.com',
  projectId: 'medibridge-lingua',
  storageBucket: 'medibridge-lingua.firebasestorage.app',
  messagingSenderId: '175982530210',
  appId: '1:175982530210:web:29bbd43dcd9a992c4f51fb',
  measurementId: 'G-8HZHCQ9XDF',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
