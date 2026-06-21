import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import { generateCertificate } from "../utils/generateCertificate";

export default function CertificatePage() {
  const { number } = useParams();
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    async function load() {
      try {
        // Busca o participante
        const ref = collection(db, "participants");
        const q = query(ref, where("number", "==", Number(number)));
        const snap = await getDocs(q);

        if (snap.empty) {
          setStatus("error");
          return;
        }

        const participantDoc = snap.docs[0];
        const participant = { id: participantDoc.id, ...participantDoc.data() };

        if (!participant.confirmed) {
          setStatus("notConfirmed");
          return;
        }

        // Busca o template
        const templateSnap = await getDoc(doc(db, "settings", "certificate-template"));

        if (!templateSnap.exists()) {
          setStatus("noTemplate");
          return;
        }

        const template = templateSnap.data();

        setStatus("generating");

        // Gera o certificado passando participante E template
        const ok = await generateCertificate(participant, template);

        if (ok) {
          // Marca como baixado
          await updateDoc(doc(db, "participants", participant.id), {
            downloaded: true,
          });
          setStatus("done");
        } else {
          setStatus("error");
        }

      } catch (error) {
        console.error(error);
        setStatus("error");
      }
    }

    load();
  }, [number]);

  const messages = {
    loading: {
      icon: "⏳",
      title: "Carregando...",
      text: "Buscando seus dados."
    },
    generating: {
      icon: "📄",
      title: "Gerando certificado...",
      text: "Aguarde, seu PDF está sendo criado."
    },
    done: {
      icon: "✅",
      title: "Certificado gerado!",
      text: "O download deve iniciar automaticamente. Verifique sua pasta de downloads."
    },
    notConfirmed: {
      icon: "⚠️",
      title: "Participação pendente",
      text: "Sua participação ainda não foi confirmada. Entre em contato com a organização."
    },
    noTemplate: {
      icon: "⚙️",
      title: "Certificado não disponível",
      text: "O certificado ainda não está disponível. Tente novamente mais tarde."
    },
    error: {
      icon: "❌",
      title: "Erro",
      text: "Não foi possível gerar o certificado. Tente novamente mais tarde."
    },
  };

  const msg = messages[status] || messages.loading;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">{msg.icon}</div>
        <h1 className="text-3xl font-bold mb-4">{msg.title}</h1>
        <p className="text-gray-400 text-lg">{msg.text}</p>
        {status === "done" && (
          <p className="mt-6 text-sm text-gray-500">
            Certificado #{number} — Grupo Orca
          </p>
        )}
      </div>
    </div>
  );
}
