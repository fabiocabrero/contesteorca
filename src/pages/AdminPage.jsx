import { useEffect, useState } from "react";

import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  deleteDoc,
  doc
} from "firebase/firestore";

import { db } from "../firebase/firebase";

export default function AdminPage() {

  const [search, setSearch] = useState("");

  const [participants, setParticipants] = useState([]);

  const [name, setName] = useState("");

  const [nextNumber, setNextNumber] = useState(1);

  const confirmedCount =
    participants.filter(p => p.confirmed).length;

  const downloadedCount =
    participants.filter(p => p.downloaded).length;

  const pendingCount =
    participants.filter(p => !p.confirmed).length;

  const filteredParticipants =
    participants.filter((item) => {

      const text = `
        ${item.number}
        ${item.name || ""}
        ${item.fullName || ""}
        ${item.station || ""}
        ${item.callsign || ""}
      `.toLowerCase();

      return text.includes(
        search.toLowerCase()
      );
    });

  async function loadParticipants() {

    try {

      const ref = collection(
        db,
        "participants"
      );

      const q = query(
        ref,
        orderBy("number", "asc")
      );

      const snap = await getDocs(q);

      const data = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setParticipants(data);

      if (data.length > 0) {

        const last =
          data[data.length - 1];

        setNextNumber(last.number + 1);

      } else {

        setNextNumber(1);

      }

    } catch (error) {

      console.error(error);

    }
  }

  async function createParticipant() {

    if (!name) {
      return alert("Digite o nome");
    }

    try {

      const ref = collection(
        db,
        "participants"
      );

      await addDoc(ref, {
        number: nextNumber,
        name,
        confirmed: false,
        downloaded: false,
        createdAt: new Date()
      });

      setName("");

      loadParticipants();

    } catch (error) {

      console.error(error);

    }
  }

  async function removeParticipant(id) {

    const confirmDelete =
      confirm("Deseja remover este participante?");

    if (!confirmDelete) {
      return;
    }

    try {

      const ref = doc(
        db,
        "participants",
        id
      );

      await deleteDoc(ref);

      loadParticipants();

    } catch (error) {

      console.error(error);

    }
  }

  function exportCSV() {

    const headers = [
      "Numeral",
      "Operador",
      "Nome Completo",
      "Estação",
      "Indicativo",
      "WhatsApp",
      "Confirmado",
      "Baixado"
    ];

    const rows = participants.map((p) => ([
      p.number,
      p.name || "",
      p.fullName || "",
      p.station || "",
      p.callsign || "",
      p.whatsapp || "",
      p.confirmed ? "Sim" : "Não",
      p.downloaded ? "Sim" : "Não"
    ]));

    const csv = [
      headers.join(";"),
      ...rows.map(r => r.join(";"))
    ].join("\n");

    const blob = new Blob(
      [csv],
      {
        type: "text/csv;charset=utf-8;"
      }
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      "participantes.csv";

    link.click();
  }

  useEffect(() => {
    loadParticipants();
  }, []);

  return (

    <div className="p-6">

      <h2 className="text-2xl font-bold mb-6">
        Painel Administrativo
      </h2>

      <div className="grid md:grid-cols-4 gap-4 mb-8">

        <div className="bg-gray-800 p-6 rounded-2xl">

          <p className="text-gray-400 text-sm mb-2">
            Participantes
          </p>

          <h3 className="text-3xl font-bold">
            {participants.length}
          </h3>

        </div>

        <div className="bg-green-700 p-6 rounded-2xl">

          <p className="text-sm mb-2">
            Confirmados
          </p>

          <h3 className="text-3xl font-bold">
            {confirmedCount}
          </h3>

        </div>

        <div className="bg-blue-700 p-6 rounded-2xl">

          <p className="text-sm mb-2">
            Certificados
          </p>

          <h3 className="text-3xl font-bold">
            {downloadedCount}
          </h3>

        </div>

        <div className="bg-yellow-600 p-6 rounded-2xl">

          <p className="text-sm mb-2">
            Pendentes
          </p>

          <h3 className="text-3xl font-bold">
            {pendingCount}
          </h3>

        </div>

      </div>

      <div className="bg-gray-800 p-6 rounded-2xl mb-8">

        <div className="mb-4">

          <label className="block mb-2 text-sm">
            Próximo numeral
          </label>

          <input
            value={nextNumber}
            disabled
            className="w-full bg-gray-700 rounded-xl p-3"
          />

        </div>

        <div className="mb-4">

          <label className="block mb-2 text-sm">
            Nome do participante
          </label>

          <input
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            className="w-full bg-gray-700 rounded-xl p-3"
          />

        </div>

        <button
          onClick={createParticipant}
          className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-xl font-semibold"
        >
          Cadastrar
        </button>

      </div>

      <div className="flex justify-between gap-4 mb-6">

        <input
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          placeholder="Buscar participante..."
          className="flex-1 bg-gray-800 rounded-2xl p-4"
        />

        <button
          onClick={exportCSV}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold"
        >
          Exportar CSV
        </button>

      </div>

      <div className="bg-gray-800 rounded-2xl overflow-x-auto">

        <table className="w-full">

          <thead className="bg-gray-700">

            <tr>

              <th className="text-left p-4">
                Nº
              </th>

              <th className="text-left p-4">
                Operador
              </th>

              <th className="text-left p-4">
                Nome Completo
              </th>

              <th className="text-left p-4">
                Estação
              </th>

              <th className="text-left p-4">
                Indicativo
              </th>

              <th className="text-left p-4">
                WhatsApp
              </th>

              <th className="text-left p-4">
                Confirmado
              </th>

              <th className="text-left p-4">
                Certificado
              </th>

              <th className="text-left p-4">
                Ações
              </th>

            </tr>

          </thead>

          <tbody>

            {filteredParticipants.map((item) => (

              <tr
                key={item.id}
                className="border-t border-gray-700"
              >

                <td className="p-4">
                  {item.number}
                </td>

                <td className="p-4">
                  {item.name}
                </td>

                <td className="p-4">
                  {item.fullName || "-"}
                </td>

                <td className="p-4">
                  {item.station || "-"}
                </td>

                <td className="p-4">
                  {item.callsign || "-"}
                </td>

                <td className="p-4">
                  {item.whatsapp || "-"}
                </td>

                <td className="p-4">

                  {item.confirmed ? (

                    <span className="bg-green-600 px-3 py-1 rounded-full text-sm">
                      Confirmado
                    </span>

                  ) : (

                    <span className="bg-yellow-600 px-3 py-1 rounded-full text-sm">
                      Pendente
                    </span>

                  )}

                </td>

                <td className="p-4">

                  {item.downloaded ? (

                    <span className="bg-blue-600 px-3 py-1 rounded-full text-sm">
                      Baixado
                    </span>

                  ) : (

                    <span className="bg-gray-600 px-3 py-1 rounded-full text-sm">
                      Não
                    </span>

                  )}

                </td>

                <td className="p-4">

                  <div className="flex gap-2">

                    {item.whatsapp && (

                      <button
                        onClick={() => {

                          const certificateLink =
                            `${window.location.origin}/certificado/${item.number}`;

                          const text = encodeURIComponent(
                            `Olá!\n\nSeu certificado do Grupo Orca está disponível:\n\n${certificateLink}`
                          );

                          window.open(
                            `https://wa.me/55${item.whatsapp.replace(/\D/g, "")}?text=${text}`,
                            "_blank"
                          );

                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-xl text-sm"
                      >
                        WhatsApp
                      </button>

                    )}

                    <button
                      onClick={() =>
                        removeParticipant(item.id)
                      }
                      className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl text-sm"
                    >
                      Excluir
                    </button>

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}