import { useState } from "react";

import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc
} from "firebase/firestore";

import { QRCodeCanvas }
  from "qrcode.react";

import { db }
  from "../firebase/firebase";

import {
  generateCertificate
} from "../utils/generateCertificate";

export default function ParticipantPage() {

  const [number, setNumber] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [participant, setParticipant] =
    useState(null);

  const [confirmed, setConfirmed] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [form, setForm] =
    useState({
      fullName: "",
      station: "",
      callsign: "",
      whatsapp: ""
    });

  async function searchParticipant() {

    if (!number || !password) {

      alert(
        "Informe numeral e senha"
      );

      return;
    }

    try {

      setLoading(true);

      const ref = collection(
        db,
        "participants"
      );

      const q = query(
        ref,
        where(
          "number",
          "==",
          Number(number)
        )
      );

      const snap =
        await getDocs(q);

      if (snap.empty) {

        alert(
          "Participante não encontrado"
        );

        setParticipant(null);

        return;
      }

      const data = {
        id: snap.docs[0].id,
        ...snap.docs[0].data()
      };

      if (
        String(data.password) !==
        String(password)
      ) {

        alert(
          "Senha inválida"
        );

        return;
      }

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

      alert(
        "Erro ao buscar participante"
      );

    } finally {

      setLoading(false);

    }
  }

  async function saveParticipant() {

    try {

      const ref = doc(
        db,
        "participants",
        participant.id
      );

      await updateDoc(ref, {
        ...form,
        confirmed: true
      });

      setConfirmed(true);

      setParticipant({
        ...participant,
        ...form,
        confirmed: true
      });

      alert(
        "Participação confirmada!"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Erro ao salvar participante"
      );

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
        "participants",
        participant.id
      );

      await updateDoc(ref, {
        downloaded: true
      });

    } catch (error) {

      console.error(error);

      alert(
        "Erro ao gerar certificado"
      );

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

            Confirmar participação

          </h2>

          <p className="text-gray-400 mb-6">

            Informe numeral e senha recebidos no contato via rádio.

          </p>

          <form
            onSubmit={(e) => {

              e.preventDefault();

              searchParticipant();

            }}
            className="grid gap-4"
          >

            <input
              value={number}
              onChange={(e) =>
                setNumber(
                  e.target.value
                )
              }
              placeholder="Numeral"
              className="bg-gray-700 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500"
            />

            <input
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              placeholder="Senha"
              type="password"
              className="bg-gray-700 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 py-4 rounded-xl font-semibold transition"
            >

              {loading
                ? "Validando..."
                : "Confirmar"}

            </button>

          </form>

        </div>

        {participant && (

          <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl">

            <div className="mb-6">

              <h2 className="text-3xl font-bold mb-2">

                Numeral #{participant.number}

              </h2>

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
                className="bg-gray-700 rounded-xl p-4 outline-none disabled:opacity-60"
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
                className="bg-gray-700 rounded-xl p-4 outline-none disabled:opacity-60"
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
                placeholder="Indicativo"
                className="bg-gray-700 rounded-xl p-4 outline-none disabled:opacity-60"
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
                className="bg-gray-700 rounded-xl p-4 outline-none disabled:opacity-60"
              />

              {!confirmed && (

                <button
                  onClick={saveParticipant}
                  className="bg-green-600 hover:bg-green-700 py-4 rounded-xl font-semibold"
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
                    className="bg-yellow-600 hover:bg-yellow-700 py-4 rounded-xl font-semibold"
                  >
                    Baixar Certificado
                  </button>

                  <button
                    onClick={sendWhatsapp}
                    className="bg-emerald-600 hover:bg-emerald-700 py-4 rounded-xl font-semibold"
                  >
                    Compartilhar WhatsApp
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