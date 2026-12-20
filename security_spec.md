# Security Spec — Enrich My Health Firestore Rules

## 1. Data Invariants
1. **No Double-Booking & No PII Leak (`bookedSlots`)**: Every booked date/time slot has a deterministic lock document at `/bookedSlots/{slotKey}` containing zero PII (only `slotKey`, `dateIso`, `timeSlot`, `status`, `bookingRef`, `bookedAt`). Creating a slot lock requires that no lock already exists AND that the matching `/bookings/{bookingRef}` document is created atomically in the same batch (`existsAfter`).
2. **PII Isolation (`bookings`)**: All client names, emails, phones, and therapy concern notes reside exclusively in `/bookings/{bookingId}`. Unauthenticated visitors can only `create` a validated booking atomically with its slot lock (`paymentStatus == 'Pending Verification'`); they can NEVER `get`, `list`, `update`, or `delete` any booking.
3. **Owner-Only Content Publishing (`siteContent`)**: Anyone can read `/siteContent/main` so all website visitors see the latest material. Only a verified admin (`email_verified == true` matching owner email OR UID listed in `/admins/{uid}`) can create, update, or delete `/siteContent/main`.
4. **Strict Immutability & Timestamps**: `bookedAt` and `createdAt` must equal `request.time`; `updatedAt` must equal `request.time`. No client can forge timestamps or assign themselves admin status (`/admins/{uid}` is strictly client-read-only for self).

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on `bookedSlots`**: Create `/bookedSlots/2026-12-25_1000AM` with extra key `isAdmin: true` → DENIED.
2. **Poisoned Doc ID on `bookedSlots`**: Create `/bookedSlots/bad$id!...` (>128 chars or invalid chars) → DENIED.
3. **Orphaned Slot Lock (no matching booking)**: Create `/bookedSlots/2026-12-25_1000AM` without batching `/bookings/EMH-123456` → DENIED (`existsAfter` fails).
4. **Forged Timestamp on `bookedSlots`**: Create with client timestamp `bookedAt: '2020-01-01T00:00:00Z'` → DENIED (`request.time`).
5. **Overwrite Existing Slot**: Attempt `update` or `create` on an already booked `/bookedSlots/2026-12-25_1000AM` as non-admin → DENIED.
6. **Public PII Read on `bookings`**: `get` or `list` `/bookings` as unauthenticated user or non-admin → DENIED.
7. **Status Shortcutting on `bookings`**: Create booking with `paymentStatus: 'Verified'` instead of `'Pending Verification'` → DENIED.
8. **1MB Concern Summary Poisoning**: Create booking with `concernSummary` length > 1000 → DENIED.
9. **Unauthorized `siteContent` Edit**: Update `/siteContent/main` without verified owner Google Sign-In → DENIED.
10. **Email Spoofing Attack**: Update `/siteContent/main` with `email: 'enrichmyhealth@gmail.com'` and `email_verified: false` → DENIED.
11. **Self-Assigned Admin Escalation**: Write `/admins/{myUid}` from client → DENIED.
12. **Blanket List Scraping on `siteContent`**: Attempt `list` on `/siteContent` collection → DENIED.
