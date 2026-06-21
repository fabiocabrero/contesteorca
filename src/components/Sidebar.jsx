import {
  LayoutDashboard,
  FileText,
  UserCog,
  LogOut,
  X
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Sidebar({ onClose }) {

  const location = useLocation();
  const { logout, role } = useAuth();

  const menu = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      path: "/admin",
      roles: ["admin", "operator", "viewer"]
    },
    {
      label: "Template",
      icon: FileText,
      path: "/admin/template",
      roles: ["admin"]
    },
    {
      label: "Usuários",
      icon: UserCog,
      path: "/admin/users",
      roles: ["admin"]
    }
  ];

  const filteredMenu = menu.filter((item) => item.roles.includes(role));

  return (
    <aside className="w-72 bg-gray-950 border-r border-gray-800 h-full flex flex-col">

      <div className="p-6 border-b border-gray-800 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Grupo Orca</h1>
          <p className="text-gray-400 mt-1 text-sm">Painel Administrativo</p>
          <div className="mt-3">
            <span className="bg-blue-600 px-3 py-1 rounded-full text-sm font-semibold">
              {role}
            </span>
          </div>
        </div>

        {/* Botão fechar — só aparece no mobile */}
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition mt-1"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-1">
          {filteredMenu.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <Icon size={22} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="p-4 border-t border-gray-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-gray-400 hover:bg-red-600 hover:text-white transition"
        >
          <LogOut size={22} />
          <span className="font-medium">Sair</span>
        </button>
      </div>

    </aside>
  );
}