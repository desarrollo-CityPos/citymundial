import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { router } from './routes';

export default function App() {
  return (
    <>
      {/* El RouterProvider controla toda la navegación que definimos en index.tsx */}
      <RouterProvider router={router} />
      
      {/* El Toaster va aquí en la raíz para que las alertas se vean por encima de cualquier vista */}
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1f2937', // bg-gray-800
            color: '#fff',
            border: '1px solid #374151', // border-gray-700
          },
          success: {
            iconTheme: {
              primary: '#10b981', // text-emerald-500
              secondary: '#fff',
            },
          },
        }}
      />
    </>
  );
}