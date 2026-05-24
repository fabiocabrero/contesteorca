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

import {
  auth,
  db
} from "../firebase/firebase";

const AuthContext =
  createContext();

export function AuthProvider({
  children
}) {

  const [user, setUser] =
    useState(null);

  const [role, setRole] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    const unsubscribe =
      onAuthStateChanged(
        auth,
        async (firebaseUser) => {

          if (firebaseUser) {

            try {

              const ref = collection(
                db,
                "artifacts",
                "projorca-a6834",
                "public",
                "data",
                "users"
              );

              const q = query(
                ref,
                where(
                  "email",
                  "==",
                  firebaseUser.email
                )
              );

              const snap =
                await getDocs(q);

              if (!snap.empty) {

                const data =
                  snap.docs[0].data();

                setRole(
                  data.role || "viewer"
                );

              } else {

                setRole("viewer");

              }

              setUser(firebaseUser);

            } catch (error) {

              console.error(error);

            }

          } else {

            setUser(null);

            setRole(null);

          }

          setLoading(false);

        }
      );

    return unsubscribe;

  }, []);

  async function login() {

    const provider =
      new GoogleAuthProvider();

    await signInWithPopup(
      auth,
      provider
    );
  }

  async function logout() {

    await signOut(auth);

  }

  return (

    <AuthContext.Provider
      value={{
        user,
        role,
        login,
        logout
      }}
    >

      {!loading && children}

    </AuthContext.Provider>

  );
}

export function useAuth() {

  return useContext(
    AuthContext
  );
}