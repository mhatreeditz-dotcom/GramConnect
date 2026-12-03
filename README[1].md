# GramConnect PWA

A responsive installable web app built with React, Vite, Firebase Firestore and PWA support.

## Run locally
1. Install Node.js LTS.
2. Extract this folder.
3. Open the folder in VS Code.
4. In Terminal run:
   ```bash
   npm install
   npm run dev
   ```

## Deploy to Vercel
1. Upload this project to a GitHub repository.
2. In Vercel choose **Add New → Project** and import that repository.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Deploy. Open the generated HTTPS link on Android Chrome.
5. Use Chrome menu → **Install app** or **Add to Home screen**.

## Firebase
The app connects to the existing GramConnect Firebase project and reads the `announcements` collection ordered by `createdAt` descending.

Important: the existing Firestore test-mode rules are temporary and too permissive for a public launch. Before real users use the app, configure authentication and restrictive Firestore Security Rules. Do not store private or sensitive information while test rules are open.
