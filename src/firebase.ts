import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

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
export const auth = getAuth(app)
