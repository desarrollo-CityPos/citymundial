import React from "react";
import { Outlet, NavLink, Navigate, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { CityMundialLogo } from "@/components/CityMundialLogo";
import {
  LayoutDashboard,
  PenLine,
  Trophy,
  ShieldAlert,
  BookOpen,
  LogOut,
} from "lucide-react";
import { toast } from "react-hot-toast";

export const MainLayout = () => {
  const { currentUser, logout } = useAuthStore();
  const navigate = useNavigate();

  // --- PROTECCIÓN DE RUTA ---
  // Si alguien intenta entrar a /dashboard sin estar logueado, lo pateamos al /login
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    toast.success("Sesión cerrada correctamente.");
    navigate("/login");
  };

  // Función auxiliar para las clases de los enlaces de navegación (NavLink)
  // NavLink de React Router nos da la propiedad `isActive` automáticamente
  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
      isActive
        ? "bg-emerald-700 text-white shadow-md"
        : "text-gray-400 hover:text-white hover:bg-gray-700"
    }`;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col font-sans">
      {/* --- CABECERA PRINCIPAL --- */}
      <header className="bg-gradient-to-r from-emerald-800 via-teal-900 to-cyan-950 border-b border-teal-700 p-4 lg:p-6 shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="bg-gray-950/40 p-3.5 rounded-2xl border border-teal-700/50 shadow-inner flex items-center justify-center">
              <CityMundialLogo className="w-48 sm:w-56 md:w-64 h-auto" />
            </div>
            <div className="text-center sm:text-left">
              <span className="text-teal-200 text-xs uppercase tracking-widest font-bold">
                Torneo Corporativo Oficial
              </span>
              <p className="text-gray-300 text-[10px] md:text-xs">
                Canadá, EE. UU. & México 2026
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-emerald-950/60 p-2 pl-4 pr-3 rounded-2xl border border-emerald-800">
            <div className="text-left">
              <span className="text-xs text-emerald-300 font-bold block uppercase tracking-wide">
                Sesión iniciada
              </span>
              <span className="text-sm font-black text-white block">
                {currentUser.name}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-900/40 hover:bg-red-900/80 text-red-200 text-xs font-bold px-3 py-2 rounded-xl border border-red-500/30 transition duration-150 flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </header>

      {/* --- MENÚ DE NAVEGACIÓN PRINCIPAL --- */}
      <nav className="bg-gray-800 border-b border-gray-700 py-1 sticky top-0 z-40 shadow-md overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto px-4 flex space-x-2">
          <NavLink to="/dashboard" className={navLinkClasses}>
            <LayoutDashboard className="w-4 h-4" /> Mi Panel
          </NavLink>

          <NavLink to="/predictions" className={navLinkClasses}>
            <PenLine className="w-4 h-4" /> Mis Pronósticos
          </NavLink>

          <NavLink to="/leaderboard" className={navLinkClasses}>
            <Trophy className="w-4 h-4" /> Tabla de Posiciones
          </NavLink>

          {/* Pestaña Exclusiva para Administradores */}
          {currentUser.isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-amber-600 text-white shadow-md"
                    : "text-amber-400 hover:text-white hover:bg-gray-700"
                }`
              }
            >
              <ShieldAlert className="w-4 h-4" /> Consola Admin 👑
            </NavLink>
          )}

          <NavLink to="/rules" className={navLinkClasses}>
            <BookOpen className="w-4 h-4" /> Reglamento
          </NavLink>
        </div>
      </nav>

      {/* --- CONTENIDO DINÁMICO (AQUÍ SE INYECTAN LAS PÁGINAS) --- */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 lg:p-6">
        <Outlet />
      </main>

      {/* --- PIE DE PÁGINA --- */}
      <footer className="bg-gray-950 border-t border-gray-800 py-6 text-center text-xs text-gray-500 mt-auto">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>
            © {new Date().getFullYear()} citymundial 2026 • Quiniela de la
            Empresa.
          </p>
          <p>
            Desarrollado para promover la integración y recreación laboral
            interna. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};
