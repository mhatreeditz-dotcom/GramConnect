# GramConnect Functional PWA

This update adds phone OTP sign-in, live service-specific updates, an admin publishing panel, and citizen service requests.

## Deploy
Upload the **contents** of this folder to the existing GitHub `GramConnect` repository, replacing the matching files and keeping the `src` folder structure. Do not upload this folder nested inside another folder.
Vercel settings: Framework `Vite`, Build `npm run build`, Output `dist`, Install `npm install`.

## Firebase setup required before testing
1. Firebase Console → Authentication → Sign-in method → enable **Phone**.
2. Authentication → Settings → Authorized domains: add your exact `*.vercel.app` project domain.
3. Firestore Database → Rules: publish the rules in `firestore/rules.txt`.
4. Sign in once with each administrator's phone number. In Firestore, create/update `users/{that user's Firebase Auth UID}` with `{ role: "admin" }` for the owner or `{ role: "panchayat" }` for a village administrator. Do this only from the Firebase Console. Never let citizens set their own role.
5. Citizens can sign in by OTP, see live service updates, and submit requests. Only authorized admin/panchayat accounts can publish updates.

## Collections
- `users/{uid}`: account profile and role
- `serviceUpdates/{id}`: title, message, category, author, createdAt
- `complaints/{id}`: userId, phone, category, message, status, createdAt

## Important
Phone OTP uses Firebase's reCAPTCHA verifier. Firebase may require billing/quotas or test phone numbers depending on project settings and usage. Firestore rules must be published before real use. This is a starter implementation; test login, posting, and requests with test accounts before sharing publicly.
