import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  limit,
  orderBy,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  PracticeContent,
  mergeWithDefaultContent,
} from '../data/defaultContent';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const OWNER_ADMIN_EMAILS = new Set([
  'enrichmyhealth@gmail.com',
  'nabhabagwan32@gmail.com',
]);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity verification
export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testFirestoreConnection();

export function makeSlotKey(dateIso: string, timeSlot: string): string {
  const cleanDate = dateIso.replace(/[^0-9-]/g, '').slice(0, 10);
  const cleanSlot = timeSlot.replace(/[^a-zA-Z0-9]/g, '').slice(0, 20);
  return `${cleanDate}_${cleanSlot}`;
}

export function isAuthorizedOwner(user: User | null): boolean {
  if (!user || !user.email || !user.emailVerified) return false;
  return OWNER_ADMIN_EMAILS.has(user.email.toLowerCase());
}

export async function signInOwnerWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutOwner(): Promise<void> {
  await signOut(auth);
}

// Real-time listener for booked slots on a specific date (PII-free)
export function subscribeToBookedSlotsForDate(
  dateIso: string,
  onUpdate: (bookedTimeSlots: string[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'bookedSlots';
  const q = query(
    collection(db, path),
    where('dateIso', '==', dateIso),
    where('status', '==', 'booked'),
    limit(20)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const slots: string[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (typeof data.timeSlot === 'string') {
          slots.push(data.timeSlot);
        }
      });
      onUpdate(slots);
    },
    (error) => {
      console.error('Live slot subscription error:', error);
      if (onError) onError(error instanceof Error ? error : new Error(String(error)));
    }
  );
}

export interface BookingCreateInput {
  bookingId: string;
  packageId: string;
  packageName: string;
  duration: string;
  priceINR: string;
  amountUSD: string;
  medium: 'Video Call' | 'Audio Call' | 'Live Chat';
  language: 'English' | 'Hindi' | 'Marathi';
  dateIso: string;
  dateLabel: string;
  timeSlot: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  concernSummary: string;
  paymentMethod: 'Google Pay' | 'Paytm' | 'PayPal';
  paymentReference: string;
}

export type AtomicBookingResult =
  | { ok: true; slotKey: string }
  | { ok: false; reason: 'already_booked' | 'error'; message: string };

// Atomically reserves /bookedSlots/{slotKey} and creates /bookings/{bookingId} in one transaction
export async function createAtomicBooking(
  input: BookingCreateInput
): Promise<AtomicBookingResult> {
  const slotKey = makeSlotKey(input.dateIso, input.timeSlot);
  const slotRef = doc(db, 'bookedSlots', slotKey);
  const bookingRef = doc(db, 'bookings', input.bookingId);

  try {
    await runTransaction(db, async (tx) => {
      const existingSlot = await tx.get(slotRef);
      if (existingSlot.exists()) {
        throw new Error('SLOT_ALREADY_BOOKED');
      }

      tx.set(slotRef, {
        slotKey,
        dateIso: input.dateIso.slice(0, 10),
        timeSlot: input.timeSlot,
        status: 'booked',
        bookingRef: input.bookingId,
        bookedAt: serverTimestamp(),
      });

      tx.set(bookingRef, {
        bookingId: input.bookingId,
        slotKey,
        packageId: input.packageId.slice(0, 80),
        packageName: input.packageName.slice(0, 140),
        duration: input.duration.slice(0, 40),
        priceINR: input.priceINR.slice(0, 40),
        amountUSD: (input.amountUSD || '').slice(0, 40),
        medium: input.medium,
        language: input.language,
        dateIso: input.dateIso.slice(0, 10),
        dateLabel: input.dateLabel.slice(0, 60),
        timeSlot: input.timeSlot,
        clientName: input.clientName.trim().slice(0, 120),
        clientEmail: input.clientEmail.trim().slice(0, 254),
        clientPhone: input.clientPhone.trim().slice(0, 40),
        concernSummary: input.concernSummary.trim().slice(0, 1000),
        paymentMethod: input.paymentMethod,
        paymentReference: input.paymentReference.trim().slice(0, 120),
        paymentStatus: 'Pending Verification',
        createdAt: serverTimestamp(),
      });
    });

    return { ok: true, slotKey };
  } catch (error) {
    if (error instanceof Error && error.message === 'SLOT_ALREADY_BOOKED') {
      return {
        ok: false,
        reason: 'already_booked',
        message:
          'This date and time slot was just reserved by another client. Please select a different available time.',
      };
    }
    console.error('Atomic booking failed:', error);
    return {
      ok: false,
      reason: 'error',
      message: 'Could not confirm slot reservation in database. Please try again.',
    };
  }
}

// Fetch globally published site content from Firestore (/siteContent/main)
export async function fetchGlobalSiteContent(): Promise<PracticeContent | null> {
  const path = 'siteContent/main';
  try {
    const snap = await getDoc(doc(db, 'siteContent', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data();
    const { updatedAt: _u, updatedBy: _b, ...rest } = data;
    return mergeWithDefaultContent(rest as Partial<PracticeContent>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// Save site content globally to Firestore (requires verified owner sign-in)
export async function saveGlobalSiteContent(content: PracticeContent): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email || !user.emailVerified) {
    throw new Error('Please sign in as the verified practice owner to publish changes globally.');
  }
  const path = 'siteContent/main';
  try {
    await setDoc(doc(db, 'siteContent', 'main'), {
      ...content,
      updatedAt: serverTimestamp(),
      updatedBy: user.email,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface AdminBookingRecord {
  bookingId: string;
  slotKey: string;
  packageName: string;
  duration: string;
  priceINR: string;
  medium: string;
  language: string;
  dateIso: string;
  dateLabel: string;
  timeSlot: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  concernSummary: string;
  paymentMethod: string;
  paymentReference: string;
  paymentStatus: 'Pending Verification' | 'Verified' | 'Cancelled';
}

export async function fetchAdminBookings(): Promise<AdminBookingRecord[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), orderBy('dateIso', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdminBookingRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateBookingPaymentStatus(
  bookingId: string,
  paymentStatus: 'Pending Verification' | 'Verified' | 'Cancelled'
): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), { paymentStatus });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Cancel booking and free its slot lock so other clients can book it again
export async function releaseBookedSlot(
  bookingId: string,
  slotKey: string
): Promise<void> {
  const path = `bookedSlots/${slotKey}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'bookedSlots', slotKey));
    batch.update(doc(db, 'bookings', bookingId), { paymentStatus: 'Cancelled' });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
