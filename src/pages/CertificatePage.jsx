import { useEffect } from "react";

import {
  useParams
} from "react-router-dom";

import {
  collection,
  query,
  where,
  getDocs
} from "firebase/firestore";

import { db } from "../firebase/firebase";

import { generateCertificate } from "../utils/generateCertificate";

export default function CertificatePage() {

  const { number } = useParams();

  useEffect(() => {

    async function loadCertificate() {

      try {

        const ref = collection(
          db,
          "participants"
        );

        const q = query(
          ref,
          where("number", "==", Number(number))
        );

        const snap = await getDocs(q);

        if (snap.empty) {

          alert("Certificado não encontrado");

          return;
        }

        const participant = snap.docs[0].data();

        await generateCertificate(participant);

      } catch (error) {

        console.error(error);

      }

    }

    loadCertificate();

  }, [number]);

  return (

    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">

      Gerando certificado...

    </div>

  );
}