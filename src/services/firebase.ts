import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, setDoc, doc } from "firebase/firestore";

// Configuración Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBvuvARhtyDnZLjO_ExI1d_BFIzAezbaxg",
  authDomain: "unicontrol-72fe1.firebaseapp.com",
  projectId: "unicontrol-72fe1",
  storageBucket: "unicontrol-72fe1.appspot.com",
  messagingSenderId: "375660497545",
  appId: "1:375660497545:web:fd82be201cb81e187a9458",
};

// Inicializar app
const app = initializeApp(firebaseConfig);

// Auth (memoria, compatible con Expo Go)
export const auth = getAuth(app);

// Google Provider
export const googleProvider = new GoogleAuthProvider();

// Firestore
export const db = getFirestore(app);

// Crear usuario en Firestore
export async function createUserProfile(uid: string, name: string, email: string) {
  await setDoc(doc(db, "Users", uid), {
    Nombre: name,
    Correo: email,
    Fecha_creacion: new Date(),
  });
}

