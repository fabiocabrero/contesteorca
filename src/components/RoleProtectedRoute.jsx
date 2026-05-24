import {
  Navigate
} from "react-router-dom";

import {
  useAuth
} from "../contexts/AuthContext";

export default function
RoleProtectedRoute({

  children,
  allowedRoles

}) {

  const {

    user,
    role,
    loading

  } = useAuth();

  if (loading) {

    return (

      <div className="
        min-h-screen
        bg-gray-900
        text-white
        flex
        items-center
        justify-center
        text-2xl
      ">

        Carregando permissões...

      </div>

    );

  }

  if (!user) {

    return (
      <Navigate to="/login" />
    );

  }

  if (!role) {

    return (

      <div className="
        min-h-screen
        bg-gray-900
        text-white
        flex
        items-center
        justify-center
        text-2xl
      ">

        Carregando perfil...

      </div>

    );

  }

  if (
    !allowedRoles.includes(role)
  ) {

    return (
      <Navigate to="/admin" />
    );

  }

  return children;
}