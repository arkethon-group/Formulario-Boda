export interface AsistiraOption {
  id: string;
  label: string;
  color: string;
}

export interface TipoRegaloOption {
  id: string;
  label: string;
  color: string;
  showGift: boolean;
}

export interface Regalo {
  id: string;
  name: string;
  qty: number;
}

export interface Config {
  title: string;
  subtitle: string;
  primaryColor: string;
  accentColor: string;
  bgColor: string;
  cardBg: string;
  formBorderColor: string;
  formLabelColor: string;
  formInputColor: string;
  formTitleColor: string;
  formSubtitleColor: string;
  formBtnTextColor: string;
  landingEmoji: string;
  landingTitleColor: string;
  landingSubtitleColor: string;
  confirmEmoji: string;
  confirmTitle: string;
  confirmSubtitle: string;
  confirmNote: string;
  confirmBg: string;
  confirmCardBg: string;
  confirmSummaryBg: string;
  confirmTitleColor: string;
  confirmTextColor: string;
  confirmNoteColor: string;
  confirmNoteBg: string;
  confirmPrimaryColor: string;
  confirmMsgSi: string;
  confirmMsgNo: string;
  confirmMsgNoSeguro: string;
  loginEmoji: string;
  loginTitle: string;
  loginSubtitle: string;
  loginBg: string;
  loginCardBg: string;
  loginTitleColor: string;
  loginSubtitleColor: string;
  loginCircleColor: string;
  loginBtnText: string;
  adminBg: string;
  adminCardBg: string;
  adminPrimaryColor: string;
  adminAccentColor: string;
  adminTabEmojis: Record<string, string>;
  ejServiceId: string;
  ejTemplateId: string;
  ejPublicKey: string;
  ejReminderTemplateId: string;
  emailFromName: string;
  giftLabelTotal: string;
  giftLabelEscogidos: string;
  giftLabelRestantes: string;
  gifts: Regalo[];
  asistira: AsistiraOption[];
  tipoRegalo: TipoRegaloOption[];
  notifDismissedTs?: number;
  [key: string]: unknown;
}

export interface Registration {
  id: string;
  nombre: string;
  email: string;
  asistiraLabel?: string;
  asistiraColor?: string;
  asistiraId?: string;
  tipoLabel?: string;
  tipoColor?: string;
  tipoId?: string;
  regalo?: string | null;
  regaloNombre?: string | null;
  ts?: string;
}

export interface AgendamientoRecipient {
  id: string;
  nombre: string;
  email: string;
}

export interface Agendamiento {
  id: string;
  fechaHora: string;
  registros: AgendamientoRecipient[];
  total: number;
  creado: string;
  ejecutado: boolean;
  ejecutadoEn?: string;
}

export type GiftCounts = Record<string, number>;
