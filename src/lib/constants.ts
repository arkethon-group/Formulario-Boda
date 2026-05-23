import type { Config } from './types';

export const mkId = (): string => Math.random().toString(36).substr(2, 9);

const GIFTS0 = [
  'Juego de Sabanas','Cortinas','Toallas','Toalla de mano','Licuadora',
  'Tasas de Café','Juego de Cubiertos','Condimenteros','Juego de Cuchillos',
  'Colador','Caldero mediano','Cucharón de arroz','Jarra de agua','Ollas',
  'Sartenes','Rayador','Tabla de picar','Trapero y tanque','Escoba y pala',
  'Abanico','Juego de Vasos de vidrio','Canasto de ropa','Portas de vidrio',
];

export const DEF_CFG: Config = {
  title: 'Confirmación de Asistencia',
  subtitle: '¡Nos encantaría contar contigo! Por favor completa el formulario.',
  primaryColor: '#7B6CF6', accentColor: '#F0A070', bgColor: '#FAF8FF', cardBg: '#FFFFFF',
  formBorderColor: '#E4DFF5', formLabelColor: '#9B96B8', formInputColor: '#1A1535',
  formTitleColor: '#1A1535', formSubtitleColor: '#8880AA', formBtnTextColor: '#FFFFFF',
  landingEmoji: '🎊', landingTitleColor: '#1A1535', landingSubtitleColor: '#8880AA',
  confirmEmoji: '🎉', confirmTitle: '¡Registro exitoso!',
  confirmSubtitle: 'Tu registro ha sido guardado correctamente.',
  confirmNote: 'Recuerda tomarle pantallazo a esta respuesta 📸',
  confirmBg: '#FAF8FF', confirmCardBg: '#FFFFFF', confirmSummaryBg: '#F9F7FF',
  confirmTitleColor: '#1A1535', confirmTextColor: '#8880AA',
  confirmNoteColor: '#C05A20', confirmNoteBg: '#FFF3E8', confirmPrimaryColor: '#7B6CF6',
  confirmMsgSi: '',
  confirmMsgNo: '{{Nombre}}, Muchas gracias por notificarnos que no podrás asistir. Agradecemos muchisimo que te hayas tomado el tiempo de responder el formulario para ayudarnos con la organización. Aun asi, si cambias de parecer o cualquier cosa surge, avisanos y llena nuevamente el formulario. Saludos: Amir y Karen',
  confirmMsgNoSeguro: '',
  loginEmoji: '🔐', loginTitle: 'Panel de Administrador',
  loginSubtitle: 'Ingresa tu contraseña para continuar',
  loginBg: '#FAF8FF', loginCardBg: '#FFFFFF', loginTitleColor: '#1A1535',
  loginSubtitleColor: '#8880AA', loginCircleColor: '#7B6CF6', loginBtnText: 'Ingresar',
  adminBg: '#F5F2FF', adminCardBg: '#FFFFFF', adminPrimaryColor: '#7B6CF6', adminAccentColor: '#F0A070',
  adminTabEmojis: { registros: '📊', regalos: '🎁', opciones: '⚙️', diseno: '🎨', configuracion: '🔧' },
  ejServiceId: '', ejTemplateId: '', ejPublicKey: '', ejReminderTemplateId: '', emailFromName: 'Organizador del Evento',
  giftLabelTotal: 'Total disponibles', giftLabelEscogidos: 'Total escogidos', giftLabelRestantes: 'Restantes',
  gifts: GIFTS0.map(n => ({ id: mkId(), name: n, qty: 1 })),
  asistira: [
    { id: mkId(), label: 'Sí', color: '#3DAB7A' },
    { id: mkId(), label: 'No', color: '#E55B5B' },
  ],
  tipoRegalo: [
    { id: mkId(), label: 'Regalo', color: '#7B6CF6', showGift: true },
    { id: mkId(), label: 'Sobre', color: '#F0A070', showGift: false },
  ],
};
