# Firestore Security Specification

## Data Invariants
1. Only the verified Google account `juanyitopro@gmail.com` (`request.auth.token.email == 'juanyitopro@gmail.com' && request.auth.token.email_verified == true`) can write `public_store/{docId}` or read/update/delete `orders/{orderId}`.
2. Public storefront visitors can read `public_store/{docId}` and create new `orders/{orderId}` documents only with `status == 'Pendiente'`, valid positive `amount`, and strict schema keys.
3. No unauthenticated or non-admin user can read `orders` (PII protection for `buyerName` / `buyerContact`).

## Dirty Dozen Test Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/public_store/main`.
2. Signed-in non-admin (`other@gmail.com`) write to `/public_store/main`.
3. Spoofed email (`juanyitopro@gmail.com` with `email_verified: false`) write to `/public_store/main`.
4. Unauthenticated read/list on `/orders`.
5. Non-admin read on `/orders/ORD-1001`.
6. Create order with pre-approved `status: "Aprobado"` instead of `"Pendiente"`.
7. Create order with negative `amount: -500`.
8. Create order with extra ghost field `isAdmin: true`.
9. Create order with oversized `buyerName` (> 120 chars).
10. Create order with invalid document ID containing illegal characters (`bad/id` or 1.5KB string).
11. Non-admin update on `/orders/ORD-1001` changing `status`.
12. Non-admin delete on `/orders/ORD-1001`.
