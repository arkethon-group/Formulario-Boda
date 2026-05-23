import { initializeApp } from 'firebase/app';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, getDoc, collection,
  addDoc, getDocs, deleteDoc, updateDoc, onSnapshot, runTransaction,
} from 'firebase/firestore';
import {
  getAuth, signInWithEmailAndPassword, signOut,
  onAuthStateChanged, updatePassword,
  EmailAuthProvider, reauthenticateWithCredential,
} from 'firebase/auth';
import type { Config, Registration, Agendamiento } from './types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string,
};

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
export const auth = getAuth(app);

export async function getCfg(defaultCfg: Config): Promise<Config> {
  try {
    const snap = await getDoc(doc(db, 'rsvp', 'config'));
    return snap.exists() ? { ...defaultCfg, ...snap.data() } : defaultCfg;
  } catch {
    return defaultCfg;
  }
}

export async function saveCfg(cfg: Config): Promise<void> {
  try { await setDoc(doc(db, 'rsvp', 'config'), cfg); } catch (e) { console.error(e); }
}

export async function patchCfg(fields: Partial<Config>): Promise<void> {
  try {
    await updateDoc(doc(db, 'rsvp', 'config'), fields as Record<string, unknown>);
  } catch {
    try { await setDoc(doc(db, 'rsvp', 'config'), fields, { merge: true }); } catch (e2) { console.error(e2); }
  }
}

export async function getRegs(): Promise<Registration[]> {
  try {
    const snap = await getDocs(collection(db, 'registros'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Registration));
  } catch { return []; }
}

export async function addReg(reg: Omit<Registration, 'id'>): Promise<Registration> {
  const newRef = doc(collection(db, 'registros'));
  const id = newRef.id;
  // With offline persistence the local IndexedDB write resolves in <100ms.
  // The 4s timeout guards against persistence fallback (memory-only mode),
  // while still letting the write continue and sync in background.
  await Promise.race([
    setDoc(newRef, reg),
    new Promise<void>(resolve => setTimeout(resolve, 4000)),
  ]).catch(e => console.error('[addReg]', e));
  return { id, ...reg };
}

export async function deleteReg(id: string): Promise<void> {
  await deleteDoc(doc(db, 'registros', id));
}

export async function addRegClaimingGift(
  reg: Omit<Registration, 'id'>,
  giftId: string,
  giftQty: number,
): Promise<Registration> {
  const newRef = doc(collection(db, 'registros'));
  const claimRef = doc(db, 'gift_claims', giftId);

  await runTransaction(db, async tx => {
    const snap = await tx.get(claimRef);
    const claimed: number = snap.exists() ? ((snap.data().claimed as number) ?? 0) : 0;
    if (claimed >= giftQty) throw new Error('regalo-agotado');
    tx.set(claimRef, { claimed: claimed + 1 }, { merge: true });
    tx.set(newRef, reg);
  });

  return { id: newRef.id, ...reg };
}

export async function decrementGiftClaim(giftId: string): Promise<void> {
  const claimRef = doc(db, 'gift_claims', giftId);
  await runTransaction(db, async tx => {
    const snap = await tx.get(claimRef);
    if (!snap.exists()) return;
    const claimed: number = (snap.data().claimed as number) ?? 0;
    tx.set(claimRef, { claimed: Math.max(0, claimed - 1) }, { merge: true });
  });
}

export async function updateReg(id: string, data: Partial<Registration>): Promise<void> {
  await updateDoc(doc(db, 'registros', id), data as Record<string, unknown>);
}

export function onRegsSnapshot(cb: (regs: Registration[]) => void) {
  return onSnapshot(
    collection(db, 'registros'),
    snap => { cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Registration))); },
    err => { console.error('[onRegsSnapshot]', err.code, err.message); },
  );
}

export function onCfgSnapshot(cb: (cfg: Config) => void) {
  return onSnapshot(
    doc(db, 'rsvp', 'config'),
    snap => { if (snap.exists()) cb(snap.data() as Config); },
    err => { console.error('[onCfgSnapshot]', err.code, err.message); },
  );
}

export async function getAgendamientos(): Promise<Agendamiento[]> {
  try {
    const snap = await getDocs(collection(db, 'agendamientos'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Agendamiento));
  } catch { return []; }
}

export async function addAgendamiento(ag: Omit<Agendamiento, 'id'>): Promise<Agendamiento> {
  const docRef = await addDoc(collection(db, 'agendamientos'), ag);
  return { id: docRef.id, ...ag };
}

export async function deleteAgendamiento(id: string): Promise<void> {
  await deleteDoc(doc(db, 'agendamientos', id));
}

export async function updateAgendamiento(id: string, data: Partial<Agendamiento>): Promise<void> {
  await updateDoc(doc(db, 'agendamientos', id), data as Record<string, unknown>);
}

export function onAgendamientosSnapshot(cb: (ags: Agendamiento[]) => void) {
  return onSnapshot(
    collection(db, 'agendamientos'),
    snap => { cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Agendamiento))); },
    err => { console.error('[onAgendamientosSnapshot]', err.code, err.message); },
  );
}

export async function fbSignIn(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function fbSignOut() {
  return signOut(auth);
}

export function fbOnAuthChanged(cb: (user: { email: string | null } | null) => void) {
  return onAuthStateChanged(auth, cb);
}

export async function fbChangePassword(currentPassword: string, newPassword: string) {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('No hay sesión activa');
  const cred = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, cred);
  await updatePassword(user, newPassword);
}
