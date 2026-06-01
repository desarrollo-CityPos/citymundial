import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-hot-toast";
import { useAuthStore } from "@/store/useAuthStore";
import { CityMundialLogo } from "@/components/CityMundialLogo";

// --- ESQUEMAS DE VALIDACIÓN CON ZOD ---
const loginSchema = z.object({
  email: z.string().email("Ingresa un correo electrónico válido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

const registerSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  email: z.string().email("Ingresa un correo electrónico válido"),
  password: z.string().min(5, "La contraseña debe tener al menos 5 caracteres"),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export const AuthScreen = () => {
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  // Traemos los datos y funciones de nuestro Store global
  const { users, login, register } = useAuthStore();

  // Configuración de React Hook Form para Login
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
    reset: resetLogin,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  // Configuración de React Hook Form para Registro
  const {
    register: registerSignup,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors },
    reset: resetRegister,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  // --- LÓGICA DE SUBMIT ---
  const onLogin = (data: LoginFormValues) => {
    const foundUser = users.find(
      (u) => u.email.toLowerCase() === data.email.toLowerCase(),
    );

    if (!foundUser) {
      toast.error("El correo ingresado no está registrado.");
      return;
    }
    if (foundUser.password !== data.password) {
      toast.error("Contraseña incorrecta. Inténtalo de nuevo.");
      return;
    }

    login(foundUser);
    toast.success(`¡Bienvenido de nuevo, ${foundUser.name}!`);
  };

  const onRegister = (data: RegisterFormValues) => {
    const emailExists = users.some(
      (u) => u.email.toLowerCase() === data.email.toLowerCase(),
    );

    if (emailExists) {
      toast.error("Este correo corporativo ya se encuentra registrado.");
      return;
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: data.name,
      email: data.email,
      password: data.password,
      isAdmin: data.email.toLowerCase() === "admin@empresa.com", // Regla de negocio de tu PoC
      predictions: {},
    };

    register(newUser);
    toast.success(`¡Cuenta creada con éxito! Bienvenido ${data.name}`);
  };

  // --- RENDERIZADO (Usando tus clases de Tailwind originales) ---
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Luces de fondo estilo estadio */}
      <div className="absolute top-[-10%] left-[-10%] bg-emerald-500/10 w-96 h-96 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] bg-teal-500/10 w-96 h-96 rounded-full blur-[120px]"></div>

      <div className="max-w-lg w-full bg-gray-850/80 backdrop-blur-md rounded-3xl border border-gray-700 p-8 shadow-2xl relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex bg-gray-900/80 p-5 rounded-3xl shadow-2xl border border-gray-750/80 transform hover:scale-105 transition duration-300 mb-6 w-full justify-center">
            <CityMundialLogo className="w-full max-w-[280px] sm:max-w-[340px] h-auto" />
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Plataforma Oficial de Quiniela Corporativa
          </p>
        </div>

        {/* Tabs de Selección */}
        <div className="bg-gray-800 p-1 rounded-xl flex mb-6 border border-gray-755">
          <button
            onClick={() => {
              setAuthMode("login");
              resetRegister();
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              authMode === "login"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            onClick={() => {
              setAuthMode("register");
              resetLogin();
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              authMode === "register"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Registrarse
          </button>
        </div>

        {/* FORMULARIOS */}
        {authMode === "login" ? (
          <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">
                Correo de la Empresa
              </label>
              <input
                type="email"
                {...registerLogin("email")}
                placeholder="ej. tu.nombre@empresa.com"
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {loginErrors.email && (
                <span className="text-red-400 text-xs mt-1">
                  {loginErrors.email.message}
                </span>
              )}
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">
                Contraseña
              </label>
              <input
                type="password"
                {...registerLogin("password")}
                placeholder="••••••••"
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {loginErrors.password && (
                <span className="text-red-400 text-xs mt-1">
                  {loginErrors.password.message}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition duration-200 mt-6 text-sm"
            >
              Acceder a la Quiniela
            </button>
          </form>
        ) : (
          <form
            onSubmit={handleRegisterSubmit(onRegister)}
            className="space-y-4"
          >
            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">
                Nombre y Apellido
              </label>
              <input
                type="text"
                {...registerSignup("name")}
                placeholder="Ej. Juan Pérez"
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {registerErrors.name && (
                <span className="text-red-400 text-xs mt-1">
                  {registerErrors.name.message}
                </span>
              )}
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">
                Correo de la Empresa
              </label>
              <input
                type="email"
                {...registerSignup("email")}
                placeholder="ej. juan.perez@empresa.com"
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {registerErrors.email && (
                <span className="text-red-400 text-xs mt-1">
                  {registerErrors.email.message}
                </span>
              )}
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">
                Crear Contraseña
              </label>
              <input
                type="password"
                {...registerSignup("password")}
                placeholder="Mínimo 5 caracteres"
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {registerErrors.password && (
                <span className="text-red-400 text-xs mt-1">
                  {registerErrors.password.message}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition duration-200 mt-6 text-sm"
            >
              Crear mi Cuenta
            </button>
          </form>
        )}

        <div className="text-center mt-6 text-[11px] text-gray-500">
          Quiniela citymundial 2026™
        </div>
      </div>
    </div>
  );
};
