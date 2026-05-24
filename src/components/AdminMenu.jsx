import {
  Link,
  useLocation
} from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

export default function AdminMenu() {

  const location =
    useLocation();

  const { role } =
    useAuth();

  const menu = [
    {
      label: "Dashboard",
      path: "/admin"
    }
  ];

  if (
    role === "admin" ||
    role === "standard"
  ) {

    menu.push({
      label: "Certificados",
      path: "/admin/template"
    });
  }

  if (role === "admin") {

    menu.push({
      label: "Usuários",
      path: "/admin/users"
    });
  }

  return (

    <div className="w-64 bg-gray-800 min-h-screen p-6 border-r border-gray-700">

      <div className="text-center mb-10">

        <img
          src="/logo-orca.jpg"
          className="w-24 h-24 mx-auto rounded-full mb-4"
        />

        <h2 className="text-2xl font-bold">
          Grupo Orca
        </h2>

      </div>

      <div className="flex flex-col gap-2">

        {menu.map((item) => (

          <Link
            key={item.path}
            to={item.path}
            className={`px-4 py-3 rounded-xl transition ${
              location.pathname === item.path
                ? "bg-blue-600"
                : "hover:bg-gray-700"
            }`}
          >
            {item.label}
          </Link>

        ))}

      </div>

    </div>
  );
}