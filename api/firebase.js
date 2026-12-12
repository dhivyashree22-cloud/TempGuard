
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";

function getFirebaseDatabase() {
  const serviceAccountText =
    process.env.FIREBASE_SERVICE_ACCOUNT;

  const databaseURL =
    process.env.FIREBASE_DATABASE_URL;

  if (!serviceAccountText || !databaseURL) {
    throw new Error("Firebase environment variables are missing");
  }

  const serviceAccount = JSON.parse(serviceAccountText);

  const app =
    getApps().length > 0
      ? getApps()[0]
      : initializeApp({
          credential: cert(serviceAccount),
          databaseURL
        });

  return getDatabase(app);
}

export { getFirebaseDatabase };
