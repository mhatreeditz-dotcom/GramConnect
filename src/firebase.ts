import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

// Uses the Firebase project details previously shared for GramConnect.
// Keep Firestore Security Rules enabled and secure before public launch.
const firebaseConfig = {
  apiKey: "AIzaSyDbyBk3CXDbJ3UezWcp6KvuZBkV4CeNtlM",
  authDomain: "gramconnect-aa6c2.firebaseapp.com",
  projectId: "gramconnect-aa6c2",
  storageBucket: "gramconnect-aa6c2.firebasestorage.app",
  messagingSenderId: "548724146503",
  appId: "1:548724146503:web:e166672d4a155c9b32cc62",
  measurementId: "G-YTWV578YQ8"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
