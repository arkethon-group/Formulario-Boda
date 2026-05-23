const NAME_RE = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(v: string): string {
  if (!v) return '';
  if (!NAME_RE.test(v)) return 'No se aceptan números o caracteres especiales, solo letras';
  if (v.length > 100) return 'Nombre demasiado largo';
  return '';
}

export function validateEmail(v: string): string {
  if (!v) return '';
  if (!EMAIL_RE.test(v)) return 'Ingresa un correo electrónico válido';
  if (v.length > 254) return 'Correo demasiado largo';
  return '';
}

export function sanitizeText(v: string): string {
  return v.replace(/[<>"'`]/g, '').slice(0, 500);
}
