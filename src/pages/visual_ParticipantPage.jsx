import { useState } from "react";

import { QRCodeCanvas } from "qrcode.react";


import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc
} from "firebase/firestore";

import { db } from "../firebase/firebase";

import { generateCertificate } from "../utils/generateCertificate";

export default function ParticipantPage() {

  const [number, setNumber] =
    useState("");

  const [participant, setParticipant] =
    useState(null);

  const [confirmed, setConfirmed] =
    useState(false);

  const [form, setForm] =
    useState({
      fullName: "",
      station: "",
      callsign: "",
      whatsapp: ""
    });

  async function searchParticipant() {

    try {

      const ref = collection(
        db,
        "artifacts",
        "projorca-a6834",
        "public",
        "data",
        "participants"
      );

      const q = query(
        ref,
        where("number", "==", Number(number))
      );

      const snap =
        await getDocs(q);

      if (snap.empty) {

        alert(
          "Participante não encontrado"
        );

        return;
      }

      const data = {
        id: snap.docs[0].id,
        ...snap.docs[0].data()
      };

      setParticipant(data);

      setConfirmed(
        data.confirmed || false
      );

      setForm({
        fullName:
          data.fullName || "",
        station:
          data.station || "",
        callsign:
          data.callsign || "",
        whatsapp:
          data.whatsapp || ""
      });

    } catch (error) {

      console.error(error);

    }
  }

  async function saveParticipant() {

    try {

      const ref = doc(
        db,
        "artifacts",
        "projorca-a6834",
        "public",
        "data",
        "participants",
        participant.id
      );

      await updateDoc(ref, {
        ...form,
        confirmed: true
      });

      setConfirmed(true);

      alert(
        "Cadastro confirmado!"
      );

    } catch (error) {

      console.error(error);

    }
  }

  async function downloadCertificate() {

    try {

      await generateCertificate({
        ...participant,
        ...form
      });

      const ref = doc(
        db,
        "artifacts",
        "projorca-a6834",
        "public",
        "data",
        "participants",
        participant.id
      );

      await updateDoc(ref, {
        downloaded: true
      });

    } catch (error) {

      console.error(error);

    }
  }

  function sendWhatsapp() {

    const certificateLink =
      `${window.location.origin}/certificado/${participant.number}`;

    const text = encodeURIComponent(
      `Olá!\n\nMeu certificado do Grupo Orca está disponível:\n\n${certificateLink}`
    );

    const phone =
      form.whatsapp.replace(/\D/g, "");

    window.open(
      `https://wa.me/55${phone}?text=${text}`,
      "_blank"
    );
  }

  return (

    <div className="min-h-screen bg-gray-900 text-white">

      <div className="max-w-3xl mx-auto p-6">

        <div className="text-center mb-10">

          <img
            src="/logo-orca.jpg"
            alt="Grupo Orca"
            className="w-40 h-40 object-cover mx-auto mb-6 rounded-full border-4 border-blue-600 shadow-2xl"
          />

          <h1 className="text-4xl md:text-5xl font-bold mb-4">

            28º Conteste do Grupo Orca

          </h1>

          <p className="text-gray-400 text-lg">

            Em QRV para todos os macanudos

          </p>

        </div>

        <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl mb-6">

          <h2 className="text-2xl font-bold mb-2">

            Confirme sua participação

          </h2>

          <p className="text-gray-400 mb-6">

            Informe o numeral recebido durante o contato via rádio.

          </p>

          <div className="flex flex-col md:flex-row gap-4">

            <input
              value={number}
              onChange={(e) =>
                setNumber(e.target.value)
              }
              placeholder="Digite seu numeral"
              className="flex-1 bg-gray-700 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              onClick={searchParticipant}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-xl font-semibold transition"
            >
              Confirmar
            </button>

          </div>

        </div>

        {participant && (

          <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl">

            <div className="mb-6">

              <h2 className="text-3xl font-bold mb-2">

                Numeral #{participant.number}

              </h2>

              <p className="text-gray-400 text-lg">

                {participant.name}

              </p>

            </div>

            <div className="grid gap-4">

              <input
                disabled={confirmed}
                value={form.fullName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    fullName:
                      e.target.value
                  })
                }
                placeholder="Nome completo"
                className="bg-gray-700 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
              />

              <input
                disabled={confirmed}
                value={form.station}
                onChange={(e) =>
                  setForm({
                    ...form,
                    station:
                      e.target.value
                  })
                }
                placeholder="Nome da estação"
                className="bg-gray-700 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
              />

              <input
                disabled={confirmed}
                value={form.callsign}
                onChange={(e) =>
                  setForm({
                    ...form,
                    callsign:
                      e.target.value
                  })
                }
                placeholder="Indicativo (opcional)"
                className="bg-gray-700 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
              />

              <input
                disabled={confirmed}
                value={form.whatsapp}
                onChange={(e) =>
                  setForm({
                    ...form,
                    whatsapp:
                      e.target.value
                  })
                }
                placeholder="WhatsApp"
                className="bg-gray-700 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
              />

              {!confirmed && (

                <button
                  onClick={saveParticipant}
                  className="bg-green-600 hover:bg-green-700 py-4 rounded-xl font-semibold transition"
                >
                  Finalizar confirmação
                </button>

              )}

              {confirmed && (

                <>

                  <div className="bg-green-700 text-center py-4 rounded-xl font-semibold">

                    Participação confirmada com sucesso

                  </div>

                  <button
                    onClick={downloadCertificate}
                    className="bg-yellow-600 hover:bg-yellow-700 py-4 rounded-xl font-semibold transition"
                  >
                    Baixar Certificado
                  </button>

                  <button
                    onClick={sendWhatsapp}
                    className="bg-emerald-600 hover:bg-emerald-700 py-4 rounded-xl font-semibold transition"
                  >
                    Enviar via WhatsApp
                  </button>

                  <div className="bg-white p-6 rounded-2xl mt-4 flex justify-center">

                  <QRCodeCanvas
                     value={`${window.location.origin}/certificado/${participant.number}`}
                     size={180}
                 />

                  </div>

                </>

              )}

            </div>

          </div>

        )}

      </div>

    </div>
  );
}