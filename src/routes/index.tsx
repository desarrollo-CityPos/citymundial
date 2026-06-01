import { createBrowserRouter, Navigate } from "react-router-dom";

// Importamos el Layout y las Vistas
import { MainLayout } from "@/layouts/MainLayout";
import { DashboardScreen } from "@/features/quiniela/components/DashboardScreen";
import { PredictionsScreen } from "@/features/quiniela/components/PredictionsScreen";
import { LeaderboardScreen } from "@/features/quiniela/components/LeaderboardScreen";
import { AdminScreen } from "@/features/quiniela/components/AdminScreen";
import { RulesScreen } from "@/features/quiniela/components/RulesScreen";
import { AuthScreen } from "@/features/auth/components/AuthScreens";

export const router = createBrowserRouter([
  {
    // Ruta pública
    path: "/login",
    element: <AuthScreen />,
  },
  {
    // Rutas protegidas (envueltas por el MainLayout)
    path: "/",
    element: <MainLayout />,
    children: [
      // Si el usuario entra a "/", lo redirigimos al dashboard inmediatamente
      { index: true, element: <Navigate to="/dashboard" replace /> },

      // Vistas inyectadas en el <Outlet /> del MainLayout
      { path: "dashboard", element: <DashboardScreen /> },
      { path: "predictions", element: <PredictionsScreen /> },
      { path: "leaderboard", element: <LeaderboardScreen /> },
      { path: "admin", element: <AdminScreen /> },
      { path: "rules", element: <RulesScreen /> },
    ],
  },
  {
    // Ruta "Catch-all" (Si escriben una URL que no existe, los mandamos al inicio)
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
