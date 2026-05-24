import { useEffect, useState }
  from "react";

import {
  collection,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  addDoc
} from "firebase/firestore";

import {
  db
} from "../firebase/firebase";

import {
  useAuth
} from "../contexts/AuthContext";

export default function UsersPage() {

  const { user } =
    useAuth();

  const [users, setUsers] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [showModal, setShowModal] =
    useState(false);

  const [newUser, setNewUser] =
    useState({
      email: "",
      role: "viewer"
    });

  useEffect(() => {

    loadUsers();

  }, []);

  async function loadUsers() {

    try {

      const ref = collection(
        db,
        "users"
      );

      const snap =
        await getDocs(ref);

      const data =
        snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));

      setUsers(data);

    } catch (error) {

      console.error(error);

      alert(
        "Erro ao carregar usuários"
      );

    } finally {

      setLoading(false);

    }
  }

  async function createUser() {

    if (!newUser.email) {

      alert(
        "Informe o email"
      );

      return;
    }

    try {

      const ref = collection(
        db,
        "users"
      );

      await addDoc(ref, {
        email:
          newUser.email,
        role:
          newUser.role
      });

      setShowModal(false);

      setNewUser({
        email: "",
        role: "viewer"
      });

      await loadUsers();

      alert(
        "Usuário criado"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Erro ao criar usuário"
      );

    }
  }

  async function changeRole(
    targetUser,
    role
  ) {

    try {

      const ref = doc(
        db,
        "users",
        targetUser.id
      );

      await updateDoc(ref, {
        role
      });

      await loadUsers();

      alert(
        "Permissão atualizada"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Erro ao atualizar usuário"
      );

    }
  }
  async function removeUser(
    targetUser
  ) {

    if (
      targetUser.email ===
      user?.email
    ) {

      alert(
        "Você não pode remover seu próprio usuário."
      );

      return;
    }

    const confirmDelete =
      confirm(
        `Remover usuário ${targetUser.email}?`
      );

    if (!confirmDelete) {
      return;
    }

    try {

      const ref = doc(
        db,
        "users",
        targetUser.id
      );

      await deleteDoc(ref);

      await loadUsers();

      alert(
        "Usuário removido"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Erro ao remover usuário"
      );

    }
  }

  function getRoleColor(role) {

    if (role === "admin") {
      return "bg-green-700";
    }

    if (role === "operator") {
      return "bg-blue-700";
    }

    return "bg-yellow-600";
  }

  if (loading) {

    return (

      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">

        <div className="text-2xl font-bold">

          Carregando usuários...

        </div>

      </div>

    );

  }

  return (

    <div className="min-h-screen bg-gray-900 text-white p-6">

      <div className="max-w-7xl mx-auto">

        <div className="flex items-center justify-between mb-10">

          <div>

            <h1 className="text-5xl font-bold mb-3">

              Usuários

            </h1>

            <p className="text-gray-400 text-lg">

              Controle de administradores do sistema

            </p>

          </div>

          <button
            onClick={() =>
              setShowModal(true)
            }
            className="bg-blue-600 hover:bg-blue-700 px-6 py-4 rounded-2xl font-semibold"
          >
            Novo Usuário
          </button>

        </div>

        <div className="bg-gray-800 rounded-3xl shadow-2xl overflow-hidden">

          <div className="overflow-auto">

            <table className="w-full">

              <thead className="bg-gray-700">

                <tr>

                  <th className="text-left p-5">
                    Email
                  </th>

                  <th className="text-left p-5">
                    Permissão
                  </th>

                  <th className="text-left p-5">
                    Ações
                  </th>

                </tr>

              </thead>

              <tbody>

                {users.map((item) => (

                  <tr
                    key={item.id}
                    className="border-t border-gray-700"
                  >

                    <td className="p-5">

                      <div className="font-medium">

                        {item.email}

                      </div>

                    </td>

                    <td className="p-5">

                      <span
                        className={`px-4 py-2 rounded-full text-sm font-semibold ${getRoleColor(item.role)}`}
                      >

                        {item.role}

                      </span>

                    </td>

                    <td className="p-5">

                      <div className="flex flex-wrap gap-3">

                        <button
                          onClick={() =>
                            changeRole(
                              item,
                              item.role === "viewer"
                                ? "operator"
                                : item.role === "operator"
                                ? "admin"
                                : "viewer"
                            )
                          }
                          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl text-sm font-medium"
                        >

                          Alterar Role

                        </button>

                        <button
                          onClick={() =>
                            removeUser(
                              item
                            )
                          }
                          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl text-sm font-medium"
                        >
                          Remover
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>
        {showModal && (

          <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-6">

            <div className="bg-gray-800 rounded-3xl p-8 w-full max-w-xl">

              <h2 className="text-3xl font-bold mb-6">

                Novo Usuário

              </h2>

              <div className="grid gap-4">

                <input
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      email:
                        e.target.value
                    })
                  }
                  placeholder="Email Google"
                  className="bg-gray-700 rounded-xl p-4 outline-none"
                />

                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      role:
                        e.target.value
                    })
                  }
                  className="bg-gray-700 rounded-xl p-4 outline-none"
                >

                  <option value="viewer">
                    Viewer
                  </option>

                  <option value="operator">
                    Operator
                  </option>

                  <option value="admin">
                    Admin
                  </option>

                </select>

                <div className="bg-blue-900/40 border border-blue-700 rounded-2xl p-4 text-sm text-blue-100 leading-relaxed">

                  O usuário deve entrar usando
                  login Google com o mesmo email
                  cadastrado aqui.

                </div>

              </div>

              <div className="flex gap-4 mt-8">

                <button
                  onClick={createUser}
                  className="flex-1 bg-green-600 hover:bg-green-700 py-4 rounded-xl font-semibold"
                >
                  Criar Usuário
                </button>

                <button
                  onClick={() =>
                    setShowModal(false)
                  }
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