import {
  initializeApp,
  getApps,
  cert,
  type ServiceAccount,
} from "firebase-admin/app";

import {
  getMessaging as firebaseMessaging,
  type Messaging,
} from "firebase-admin/messaging";

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

let messaging: Messaging | null = null;

export const initializeFirebase = (): void => {
  if (getApps().length) {
    messaging = firebaseMessaging();
    return;
  }

  const firebaseKeyPath = process.env.FIREBASE_KEY_PATH;

  if (!firebaseKeyPath) {
    console.log("[Firebase] Key path is missing");
    return;
  }

  const keyPath = resolve(firebaseKeyPath);

  if (!existsSync(keyPath)) {
    console.log(
      `[Firebase] Service account not found at ${keyPath}`,
    );
    return;
  }

  try {
    const serviceAccount = JSON.parse(
      readFileSync(keyPath, "utf-8"),
    ) as ServiceAccount;

    initializeApp({
      credential: cert(serviceAccount),
    });

    messaging = firebaseMessaging();

    console.log("[Firebase] Admin SDK Initialized");
  } catch (error) {
    console.log("[Firebase] Failed to Initialize", error);
  }
};

export const getMessaging = (): Messaging | null => messaging;