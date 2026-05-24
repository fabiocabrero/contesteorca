import { useEffect, useState } from "react";

import {
  collection,
  getDocs,
  doc,
  updateDoc,
  addDoc,
  deleteDoc
} from "firebase/firestore";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

import { db } from "../firebase/firebase";

import {
  generateCertificate
} from "../utils/generateCertificate";

import {
  useAuth
} from "../contexts/AuthContext";

import {
  saveOfflineAction,
  getOfflineQueue,
  removeOfflineItem
} from "../utils/offlineQueue";

export default function DashboardPage() {

  const { role } =
    useAuth();

  const canEdit =
    role === "admin" ||
    role === "operator";

  const canDelete =
    role === "admin" ||
    role === "operator";

  const [participants, setParticipants] =
    useState([]);

  const [filtered, setFiltered] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [editing, setEditing] =
    useState(null);

  const [showNew, setShowNew] =
    useState(false);

  const [stationStats, setStationStats] =
    useState([]);

  const [stats, setStats] =
    useState({
      total: 0,
      confirmed: 0,
      pending: 0,
      downloaded: 0
    });

  const [form, setForm] =
    useState({
      number: "",
      fullName: "",
      password: ""
    });

  const [isOffline, setIsOffline] =
    useState(
      !navigator.onLine
    );

  useEffect(() => {

    loadParticipants();

    function handleOnline() {

      setIsOffline(false);

      syncOfflineQueue();

    }

    function handleOffline() {

      setIsOffline(true);

    }

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    return () => {

      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );

    };

  }, []);

  async function syncOfflineQueue() {

    const queue =
      getOfflineQueue();

    if (!queue.length) {
      return;
    }

    try {

      for (
        let i = 0;
        i < queue.length;
        i++
      ) {

        const item =
          queue[i];

        if (
          item.type ===
          "create"
        ) {

          const ref =
            collection(
              db,
              "participants"
            );

          await addDoc(
            ref,
            item.data
          );

        }

        removeOfflineItem(i);

      }

      await loadParticipants();

      alert(
        "Sincronização offline concluída"
      );

    } catch (error) {

      console.error(error);

    }
  }

  function generatePassword() {

    return Math.floor(
      1000 + Math.random() * 9000
    ).toString();

  }

  function generateNextNumber(data) {

    if (!data.length) {
      return 1;
    }

    const max =
      Math.max(
        ...data.map((p) =>
          Number(p.number || 0)
        )
      );

    return max + 1;

  }

  async function loadParticipants() {

    try {

      const ref = collection(
        db,
        "participants"
      );

      const snap =
        await getDocs(ref);

      const data =
        snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));

      setParticipants(data);

      setFiltered(data);

      const confirmed =
        data.filter(
          (p) => p.confirmed
        ).length;

      const downloaded =
        data.filter(
          (p) => p.downloaded
        ).length;

      setStats({
        total: data.length,
        confirmed,
        pending:
          data.length - confirmed,
        downloaded
      });

      const stations = {};

      data.forEach((p) => {

        const name =
          p.station || "Sem estação";

        stations[name] =
          (stations[name] || 0) + 1;

      });

      const stationData =
        Object.entries(stations)
          .map(([name, total]) => ({
            name,
            total
          }))
          .sort(
            (a, b) =>
              b.total - a.total
          )
          .slice(0, 10);

      setStationStats(stationData);

    } catch (error) {

      console.error(error);

      alert(
        "Erro ao carregar participantes"
      );

    }
  }
  function exportCSV() {

    if (!canEdit) return;

    const headers = [
      "Numeral",
      "Nome",
      "Senha",
      "WhatsApp",
      "Confirmado"
    ];

    const rows =
      participants.map((p) => [
        p.number,
        p.fullName,
        p.password,
        p.whatsapp || "",
        p.confirmed
          ? "SIM"
          : "NAO"
      ]);

    const csv = [
      headers.join(";"),
      ...rows.map(
        (r) => r.join(";")
      )
    ].join("\n");

    const blob =
      new Blob(
        ["\uFEFF" + csv],
        {
          type:
            "text/csv;charset=utf-8;"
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

  function resetForm() {

    const nextNumber =
      generateNextNumber(
        participants
      );

    setForm({
      number: nextNumber,
      fullName: "",
      password:
        generatePassword()
    });

  }

  function handleSearch(value) {

    setSearch(value);

    const filteredData =
      participants.filter((p) => {

        const text =
          `${p.fullName} ${p.number}`
            .toLowerCase();

        return text.includes(
          value.toLowerCase()
        );

      });

    setFiltered(filteredData);

  }

  async function toggleConfirmation(
    participant
  ) {

    if (!canEdit) return;

    try {

      if (isOffline) {

        saveOfflineAction({
          type: "confirm",
          participantId:
            participant.id,
          data: {
            confirmed:
              !participant.confirmed
          }
        });

        alert(
          "Alteração salva offline"
        );

        return;
      }

      const ref = doc(
        db,
        "participants",
        participant.id
      );

      await updateDoc(ref, {
        confirmed:
          !participant.confirmed
      });

      await loadParticipants();

    } catch (error) {

      console.error(error);

    }
  }

  function sendWhatsapp(
    participant
  ) {

    if (!participant.whatsapp) {

      alert(
        "Participante ainda não informou WhatsApp."
      );

      return;
    }

    const certificateLink =
      `${window.location.origin}/certificado/${participant.number}`;

    const text = encodeURIComponent(
      `Olá!\n\nSeu certificado do Grupo Orca está disponível:\n\n${certificateLink}`
    );

    const phone =
      participant.whatsapp.replace(
        /\D/g,
        ""
      );

    window.open(
      `https://wa.me/55${phone}?text=${text}`,
      "_blank"
    );
  }

  function openEdit(participant) {

    if (!canEdit) return;

    setEditing(participant);

    setForm({
      number:
        participant.number,
      fullName:
        participant.fullName,
      password:
        participant.password
    });

  }

  async function saveEdit() {

    try {

      if (isOffline) {

        saveOfflineAction({
          type: "edit",
          participantId:
            editing.id,
          data: form
        });

        setEditing(null);

        alert(
          "Edição salva offline"
        );

        return;
      }

      const ref = doc(
        db,
        "participants",
        editing.id
      );

      await updateDoc(ref, {
        ...form
      });

      setEditing(null);

      await loadParticipants();

    } catch (error) {

      console.error(error);

    }
  }
  async function createParticipant() {

    try {

      const participantData = {
        number:
          Number(form.number),
        fullName:
          form.fullName,
        password:
          form.password,
        confirmed: false,
        downloaded: false,
        createdAt:
          new Date()
      };

      if (isOffline) {

        saveOfflineAction({
          type: "create",
          data:
            participantData
        });

        setShowNew(false);

        resetForm();

        alert(
          "Participante salvo offline"
        );

        return;
      }

      const ref = collection(
        db,
        "participants"
      );

      await addDoc(
        ref,
        participantData
      );

      setShowNew(false);

      resetForm();

      await loadParticipants();

    } catch (error) {

      console.error(error);

    }
  }

  async function removeParticipant(
    participant
  ) {

    if (!canDelete) return;

    const confirmDelete =
      confirm(
        `Excluir participante #${participant.number}?`
      );

    if (!confirmDelete) {
      return;
    }

    try {

      if (isOffline) {

        saveOfflineAction({
          type: "delete",
          participantId:
            participant.id
        });

        alert(
          "Exclusão salva offline"
        );

        return;
      }

      const ref = doc(
        db,
        "participants",
        participant.id
      );

      await deleteDoc(ref);

      await loadParticipants();

      alert(
        "Participante removido"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Erro ao remover participante"
      );

    }
  }

  const pieData = [
    {
      name: "Confirmados",
      value: stats.confirmed
    },
    {
      name: "Pendentes",
      value: stats.pending
    }
  ];

  return (

    <div className="min-h-screen bg-gray-900 text-white p-6">

      <div className="max-w-7xl mx-auto">

        {isOffline && (

          <div className="bg-yellow-600 text-black font-bold rounded-2xl p-4 mb-6 text-center shadow-2xl">

            MODO OFFLINE ATIVO ·
            alterações serão sincronizadas automaticamente

          </div>

        )}

        <div className="flex items-center justify-between mb-8">

          <div>

            <h1 className="text-5xl font-bold mb-2">
              Dashboard
            </h1>

            <p className="text-gray-400">
              Administração Grupo Orca
            </p>

          </div>

          <div className="flex gap-3">

            {canEdit && (

              <button
                onClick={exportCSV}
                className="bg-green-600 hover:bg-green-700 px-6 py-4 rounded-2xl font-semibold"
              >
                Exportar CSV
              </button>

            )}

            {canEdit && (

              <button
                onClick={() => {
                  resetForm();
                  setShowNew(true);
                }}
                className="bg-blue-600 hover:bg-blue-700 px-6 py-4 rounded-2xl font-semibold"
              >
                Novo Participante
              </button>

            )}

          </div>

        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-10">

          <div className="bg-gray-800 rounded-2xl p-6">
            <div className="text-gray-400 mb-2">
              Participantes
            </div>
            <div className="text-4xl font-bold">
              {stats.total}
            </div>
          </div>

          <div className="bg-green-700 rounded-2xl p-6">
            <div className="text-green-100 mb-2">
              Confirmados
            </div>
            <div className="text-4xl font-bold">
              {stats.confirmed}
            </div>
          </div>

          <div className="bg-yellow-600 rounded-2xl p-6">
            <div className="text-yellow-100 mb-2">
              Pendentes
            </div>
            <div className="text-4xl font-bold">
              {stats.pending}
            </div>
          </div>

          <div className="bg-blue-700 rounded-2xl p-6">
            <div className="text-blue-100 mb-2">
              Certificados
            </div>
            <div className="text-4xl font-bold">
              {stats.downloaded}
            </div>
          </div>

        </div>
            <div className="grid lg:grid-cols-2 gap-6 mb-10">

          <div className="bg-gray-800 rounded-2xl p-6 shadow-2xl h-[400px]">

            <h2 className="text-2xl font-bold mb-6">
              Confirmados x Pendentes
            </h2>

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={120}
                  label
                >

                  <Cell fill="#16a34a" />

                  <Cell fill="#ca8a04" />

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

          </div>

          <div className="bg-gray-800 rounded-2xl p-6 shadow-2xl h-[400px]">

            <h2 className="text-2xl font-bold mb-6">
              Ranking de Estações
            </h2>

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <BarChart
                data={stationStats}
              >

                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="name" />

                <YAxis />

                <Tooltip />

                <Bar
                  dataKey="total"
                  fill="#2563eb"
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        <div className="bg-gray-800 rounded-2xl p-6 shadow-2xl mb-6">

          <input
            value={search}
            onChange={(e) =>
              handleSearch(
                e.target.value
              )
            }
            placeholder="Buscar participante..."
            className="w-full bg-gray-700 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500"
          />

        </div>

        <div className="bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">

          <div className="overflow-auto">

            <table className="w-full">

              <thead className="bg-gray-700">

                <tr>

                  <th className="text-left p-4">
                    Numeral
                  </th>

                  <th className="text-left p-4">
                    Nome
                  </th>

                  <th className="text-left p-4">
                    Senha
                  </th>

                  <th className="text-left p-4">
                    Status
                  </th>

                  <th className="text-left p-4">
                    Ações
                  </th>

                </tr>

              </thead>

              <tbody>

                {filtered.map(
                  (participant) => (

                  <tr
                    key={participant.id}
                    className="border-t border-gray-700"
                  >

                    <td className="p-4 font-bold">
                      #{participant.number}
                    </td>

                    <td className="p-4">
                      {participant.fullName}
                    </td>

                    <td className="p-4 font-mono text-lg tracking-widest">
                      {participant.password}
                    </td>

                    <td className="p-4">

                      {participant.confirmed ? (

                        <span className="bg-green-700 px-3 py-1 rounded-full text-sm">
                          Confirmado
                        </span>

                      ) : (

                        <span className="bg-yellow-600 px-3 py-1 rounded-full text-sm">
                          Pendente
                        </span>

                      )}

                    </td>

                    <td className="p-4">

                      <div className="flex flex-wrap gap-2">

                        {canEdit && (

                          <button
                            onClick={() =>
                              openEdit(
                                participant
                              )
                            }
                            className="bg-purple-600 hover:bg-purple-700 px-3 py-2 rounded-lg text-sm"
                          >
                            Editar
                          </button>

                        )}

                        {canEdit && (

                          <button
                            onClick={() =>
                              toggleConfirmation(
                                participant
                              )
                            }
                            className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg text-sm"
                          >

                            {participant.confirmed
                              ? "Desbloquear"
                              : "Confirmar"}

                          </button>

                        )}

                        {canEdit && (

                          <button
                            onClick={() =>
                              generateCertificate(
                                participant
                              )
                            }
                            className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg text-sm"
                          >
                            Certificado
                          </button>

                        )}

                        {canEdit && (

                          <button
                            onClick={() =>
                              sendWhatsapp(
                                participant
                              )
                            }
                            className="bg-green-600 hover:bg-green-700 px-3 py-2 rounded-lg text-sm"
                          >
                            WhatsApp
                          </button>

                        )}

                        {canDelete && (

                          <button
                            onClick={() =>
                              removeParticipant(
                                participant
                              )
                            }
                            className="bg-red-600 hover:bg-red-700 px-3 py-2 rounded-lg text-sm"
                          >
                            Excluir
                          </button>

                        )}

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

        {(editing || showNew) && (

          <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-6">

            <div className="bg-gray-800 rounded-3xl p-8 w-full max-w-2xl">

              <h2 className="text-3xl font-bold mb-6">

                {editing
                  ? "Editar Participante"
                  : "Novo Participante"}

              </h2>

              <div className="grid gap-4">

                <div>

                  <div className="text-gray-400 mb-2">
                    Numeral automático
                  </div>

                  <div className="bg-gray-700 rounded-xl p-4 text-4xl font-bold text-center">
                    #{form.number}
                  </div>

                </div>

                <input
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      fullName:
                        e.target.value
                    })
                  }
                  placeholder="Nome rápido"
                  className="bg-gray-700 rounded-xl p-4 outline-none"
                />

                <div className="bg-blue-900 rounded-xl p-6">

                  <div className="text-blue-200 mb-2">
                    Senha gerada
                  </div>

                  <div className="text-5xl font-bold text-center tracking-[12px]">
                    {form.password}
                  </div>

                </div>

              </div>

              <div className="flex gap-4 mt-8">

                <button
                  onClick={
                    editing
                      ? saveEdit
                      : createParticipant
                  }
                  className="flex-1 bg-green-600 hover:bg-green-700 py-4 rounded-xl font-semibold"
                >

                  {editing
                    ? "Salvar"
                    : "Cadastrar"}

                </button>

                <button
                  onClick={() => {

                    setEditing(null);

                    setShowNew(false);

                  }}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 py-4 rounded-xl font-semibold"
                >
                  Cancelar
                </button>

              </div>

            </div>

          </div>

        )}

      </div>

    </div>

  );
}