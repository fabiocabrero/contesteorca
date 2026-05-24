import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import {
  collection,
  query,
  where,
  getDocs
} from "firebase/firestore";

import { auth, db } from "../firebase/firebase";

const AuthContext = createContext();

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log("1. onAuthStateChanged disparou", firebaseUser?.email);

      try {

        if (!firebaseUser) {
          console.log("2. Sem usuário, saindo");
          setUser(null);
          setRole(null);
          setLoading(false);
          return;
        }

        console.log("3. Buscando role no Firestore...");
        const ref = collection(db, "users");
        const q = query(ref, where("email", "==", firebaseUser.email));
        const snap = await getDocs(q);
        console.log("4. Firestore respondeu, vazio?", snap.empty);

        if (snap.empty) {
          alert("Usuário sem permissão.");
          await signOut(auth);
          setUser(null);
          setRole(null);
          setLoading(false);
          return;
        }

        const data = snap.docs[0].data();
        console.log("5. Role encontrada:", data.role);
        setUser(firebaseUser);
        setRole(data.role);

      } catch (error) {
        console.error("ERRO:", error);
        setUser(null);
        setRole(null);
      } finally {
        console.log("6. finally - setLoading(false)");
        setLoading(false);
      }

    });

    return unsubscribe;

  }, []);

  async function login() {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider); // ← corrigido
    } catch (error) {
      console.error(error);
      alert("Erro no login");
    }
  }

  async function logout() {
    await signOut(auth);
    setUser(null);
    setRole(null);
  }

  return (
    <AuthContext.Provider value={{ user, role, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
