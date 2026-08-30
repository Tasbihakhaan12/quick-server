// ============================================================
// QuickServe — data layer
// Exposes one consistent async API to every page.
// Under the hood it talks to Firebase Auth + Firestore, OR — while
// DEMO_MODE is on (no Firebase keys yet) — to localStorage, so the
// whole workflow (including "refresh must not lose data") works
// immediately without any setup.
// ============================================================

import {
  DEMO_MODE, auth, db,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, updateProfile,
  doc, setDoc, getDoc, getDocs, addDoc, updateDoc, collection, query, where, orderBy, serverTimestamp
} from "./firebase-config.js";
import { SEED_PROVIDERS } from "./seed-data.js";

/* ---------------------------------------------------------
   DEMO STORE (localStorage) — mirrors the Firestore shape
--------------------------------------------------------- */
const LS_USERS = "qs_users";
const LS_SESSION = "qs_session";
const LS_PROVIDERS = "qs_providers";
const LS_BOOKINGS = "qs_bookings";

function lsGet(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function lsSet(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function ensureSeed() {
  if (!localStorage.getItem(LS_PROVIDERS)) lsSet(LS_PROVIDERS, SEED_PROVIDERS);
  if (!localStorage.getItem(LS_USERS)) lsSet(LS_USERS, {});
  if (!localStorage.getItem(LS_BOOKINGS)) lsSet(LS_BOOKINGS, []);
}
if (DEMO_MODE) ensureSeed();

function uid() { return "u_" + Math.random().toString(36).slice(2, 10); }
function bookingId() {
  return "BK-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 5).toUpperCase();
}

const authListeners = [];
function fireAuthListeners() {
  const session = lsGet(LS_SESSION, null);
  authListeners.forEach(cb => cb(session));
}

/* ---------------------------------------------------------
   AUTH
--------------------------------------------------------- */
export async function signup({ name, email, password, role }) {
  if (DEMO_MODE) {
    const users = lsGet(LS_USERS, {});
    if (users[email]) throw new Error("An account with this email already exists.");
    const id = uid();
    users[email] = { id, name, email, password, role };
    lsSet(LS_USERS, users);
    lsSet(LS_SESSION, { id, name, email, role });
    fireAuthListeners();
    return { id, name, email, role };
  }
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  await setDoc(doc(db, "users", cred.user.uid), { name, email, role, createdAt: serverTimestamp() });
  return { id: cred.user.uid, name, email, role };
}

export async function login({ email, password }) {
  if (DEMO_MODE) {
    const users = lsGet(LS_USERS, {});
    const u = users[email];
    if (!u || u.password !== password) throw new Error("Invalid email or password.");
    lsSet(LS_SESSION, { id: u.id, name: u.name, email: u.email, role: u.role });
    fireAuthListeners();
    return u;
  }
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const snap = await getDoc(doc(db, "users", cred.user.uid));
  return { id: cred.user.uid, ...snap.data() };
}

export async function logout() {
  if (DEMO_MODE) {
    localStorage.removeItem(LS_SESSION);
    fireAuthListeners();
    return;
  }
  await signOut(auth);
}

// callback(userOrNull) — fires immediately with current state, then on changes
export function onAuth(callback) {
  if (DEMO_MODE) {
    authListeners.push(callback);
    callback(lsGet(LS_SESSION, null));
    return;
  }
  onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) return callback(null);
    const snap = await getDoc(doc(db, "users", fbUser.uid));
    callback({ id: fbUser.uid, ...snap.data() });
  });
}

export function getSession() {
  return DEMO_MODE ? lsGet(LS_SESSION, null) : null; // real mode: pages use onAuth
}

/* ---------------------------------------------------------
   PROVIDERS
--------------------------------------------------------- */
export async function getProviders() {
  if (DEMO_MODE) return lsGet(LS_PROVIDERS, SEED_PROVIDERS);
  const snap = await getDocs(collection(db, "providers"));
  if (snap.empty) {
    // first run: seed Firestore so the app has content
    for (const p of SEED_PROVIDERS) await setDoc(doc(db, "providers", p.id), p);
    return SEED_PROVIDERS;
  }
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getProviderById(id) {
  const all = await getProviders();
  return all.find(p => p.id === id) || null;
}

/* ---------------------------------------------------------
   BOOKINGS
--------------------------------------------------------- */
export async function createBooking(data) {
  const payload = {
    bookingId: bookingId(),
    status: "pending",
    review: null,
    createdAt: DEMO_MODE ? Date.now() : serverTimestamp(),
    ...data
  };
  if (DEMO_MODE) {
    const all = lsGet(LS_BOOKINGS, []);
    payload.id = payload.bookingId;
    all.unshift(payload);
    lsSet(LS_BOOKINGS, all);
    return payload;
  }
  const ref = await addDoc(collection(db, "bookings"), payload);
  return { id: ref.id, ...payload };
}

export async function getBookingsForCustomer(customerId) {
  if (DEMO_MODE) return lsGet(LS_BOOKINGS, []).filter(b => b.customerId === customerId);
  const q = query(collection(db, "bookings"), where("customerId", "==", customerId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getBookingsForProvider(providerId) {
  if (DEMO_MODE) return lsGet(LS_BOOKINGS, []).filter(b => b.providerId === providerId);
  const q = query(collection(db, "bookings"), where("providerId", "==", providerId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

const ALLOWED_TRANSITIONS = {
  pending: ["accepted", "rejected"],
  accepted: ["in_progress"],
  in_progress: ["completed"],
  rejected: [],
  completed: []
};

export async function updateBookingStatus(id, nextStatus) {
  if (DEMO_MODE) {
    const all = lsGet(LS_BOOKINGS, []);
    const b = all.find(x => x.id === id);
    if (!b) throw new Error("Booking not found.");
    if (!ALLOWED_TRANSITIONS[b.status]?.includes(nextStatus)) {
      throw new Error(`Cannot move a "${b.status}" booking to "${nextStatus}".`);
    }
    b.status = nextStatus;
    lsSet(LS_BOOKINGS, all);
    return b;
  }
  const ref = doc(db, "bookings", id);
  const snap = await getDoc(ref);
  const current = snap.data();
  if (!ALLOWED_TRANSITIONS[current.status]?.includes(nextStatus)) {
    throw new Error(`Cannot move a "${current.status}" booking to "${nextStatus}".`);
  }
  await updateDoc(ref, { status: nextStatus });
  return { ...current, status: nextStatus };
}

export async function addReview(bookingId, rating, comment) {
  if (DEMO_MODE) {
    const all = lsGet(LS_BOOKINGS, []);
    const b = all.find(x => x.id === bookingId);
    if (!b) throw new Error("Booking not found.");
    if (b.status !== "completed") throw new Error("You can only review a completed booking.");
    if (b.review) throw new Error("This booking has already been reviewed.");
    b.review = { rating, comment, createdAt: Date.now() };
    lsSet(LS_BOOKINGS, all);
    return b;
  }
  const ref = doc(db, "bookings", bookingId);
  const snap = await getDoc(ref);
  const current = snap.data();
  if (current.status !== "completed") throw new Error("You can only review a completed booking.");
  if (current.review) throw new Error("This booking has already been reviewed.");
  const review = { rating, comment, createdAt: serverTimestamp() };
  await updateDoc(ref, { review });
  return { ...current, review };
}

export async function getReviewsForProvider(providerId) {
  const list = DEMO_MODE
    ? lsGet(LS_BOOKINGS, []).filter(b => b.providerId === providerId && b.review)
    : (await getBookingsForProvider(providerId)).filter(b => b.review);
  return list;
}

export { DEMO_MODE };
