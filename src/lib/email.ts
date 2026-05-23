import emailjs from '@emailjs/browser';
import type { Config, Registration } from './types';

export async function sendConfirmEmail(reg: Registration, cfg: Config): Promise<void> {
  if (!cfg.ejServiceId || !cfg.ejTemplateId || !cfg.ejPublicKey)
    throw new Error('EmailJS no configurado');
  await emailjs.send(
    cfg.ejServiceId,
    cfg.ejTemplateId,
    {
      to_email: reg.email, to_name: reg.nombre, nombre: reg.nombre, email: reg.email,
      asistira: reg.asistiraLabel ?? '—', tipo_regalo: reg.tipoLabel ?? '—',
      regalo: reg.regaloNombre ?? 'No aplica', event_title: cfg.title,
      confirm_note: cfg.confirmNote, confirm_subtitle: cfg.confirmSubtitle,
    },
    cfg.ejPublicKey,
  );
}

export async function sendReminderEmail(reg: Registration, cfg: Config): Promise<void> {
  if (!cfg.ejServiceId || !cfg.ejPublicKey)
    throw new Error('EmailJS no configurado');
  const templateId = cfg.ejReminderTemplateId || cfg.ejTemplateId;
  if (!templateId) throw new Error('Template ID no configurado');
  await emailjs.send(
    cfg.ejServiceId,
    templateId,
    {
      to_email: reg.email, to_name: reg.nombre, nombre: reg.nombre, email: reg.email,
      asistira: reg.asistiraLabel ?? '—', tipo_regalo: reg.tipoLabel ?? '—',
      regalo: reg.regaloNombre ?? 'No aplica', event_title: cfg.title,
    },
    cfg.ejPublicKey,
  );
}
