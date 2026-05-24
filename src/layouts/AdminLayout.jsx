import { Outlet }
  from "react-router-dom";

import Sidebar
  from "../components/Sidebar";

export default function AdminLayout() {

  return (

    <div className="min-h-screen bg-gray-900 flex">

      <Sidebar />

      <main className="flex-1 overflow-auto">

        <Outlet />

      </main>

    </div>
  );
}