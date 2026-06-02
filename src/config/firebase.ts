import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Vite expone las variables de entorno a través de import.meta.env
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Inicializamos la app de Firebase
const app = initializeApp(firebaseConfig);

// Exportamos la instancia de Auth y el Proveedor de Google
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Opcional: Forzar a que siempre pida seleccionar cuenta de Google
googleProvider.setCustomParameters({
  prompt: "select_account",
});
