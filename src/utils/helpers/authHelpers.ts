export const checkIsAdmin = (email: string | null | undefined): boolean => {
  if (!email) return false;

  // 1. Leemos la variable de entorno de Vite
  const envEmails = import.meta.env.VITE_ADMIN_EMAILS;

  if (!envEmails) return false;

  // 2. Convertimos el string separado por comas en un Array real de JavaScript
  // Usamos .map(e => e.trim().toLowerCase()) para evitar errores por espacios o mayúsculas
  const adminList = envEmails
    .split(",")
    .map((e: string) => e.trim().toLowerCase());

  // 3. Verificamos si el correo del usuario está en esa lista
  return adminList.includes(email.trim().toLowerCase());
};
