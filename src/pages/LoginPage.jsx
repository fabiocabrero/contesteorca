import {
  useEffect
} from "react";

import {
  useNavigate
} from "react-router-dom";

import {
  useAuth
} from "../contexts/AuthContext";

export default function
LoginPage() {

  const {

    login,
    user,
    role,
    loading

  } = useAuth();

  const navigate =
    useNavigate();

  useEffect(() => {

    if (

      !loading &&

      user &&

      role

    ) {

      navigate(
        "/admin"
      );

    }

  }, [

    user,
    role,
    loading

  ]);

  async function
  handleLogin() {

    try {
        await login();

    } catch (error) {

      console.error(
        error
      );

      alert(
        "Erro ao realizar login"
      );

    }

  }

  return (

    <div className="
      min-h-screen
      bg-gray-900
      text-white
      flex
      items-center
      justify-center
      p-6
    ">

      <div className="
        bg-gray-800
        p-8
        rounded-2xl
        shadow-xl
        w-full
        max-w-md
      ">

        <div className="
          text-center
          mb-8
        ">

          <img

            src="/logo-orca.jpg"

            alt="Grupo Orca"

            className="
              w-28
              h-28
              rounded-full
              mx-auto
              mb-4
              border-4
              border-blue-600
            "
          />

          <h1 className="
            text-3xl
            font-bold
            mb-2
          ">

            Grupo Orca

          </h1>

          <p className="
            text-gray-400
          ">

            Sistema de Conteste

          </p>

        </div>
            <button

          onClick={
            handleLogin
          }

          className="
            w-full
            bg-blue-600
            hover:bg-blue-700
            transition
            rounded-xl
            py-4
            font-semibold
          "
        >

          Entrar com Google

        </button>

      </div>

    </div>

  );
}