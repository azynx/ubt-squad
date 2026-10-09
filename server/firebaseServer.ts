// Imported before server.ts executes dotenv.config(): load overrides before Admin initialization.
import 'dotenv/config';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Credentials come from the deployment service identity / ADC, never the browser.
const serverApp = getApps().find((app) => app.name === 'ubt-server') ||
  initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || firebaseConfig.projectId }, 'ubt-server');
export const serverDb = getFirestore(serverApp, process.env.FIRESTORE_DATABASE_ID || firebaseConfig.firestoreDatabaseId);
export const serverAuth = getAuth(serverApp);
