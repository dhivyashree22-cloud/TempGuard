
import { getFirebaseDatabase } from "./firebase.js";

export default async function handler(req, res) {
 
if (req.method === "DELETE") {
    try {
      const db = getFirebaseDatabase();
      await db.ref("devices/tempguard_01").remove();
      return res.status(200).json({ success: true, history: [] });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    const db = getFirebaseDatabase();

    const deviceRef = db.ref("devices/tempguard_01");

    const latestSnapshot =
      await deviceRef.child("latest").get();

    const historySnapshot =
      await deviceRef.child("history")
        .orderByChild("receivedAt")
        .limitToLast(100)
        .get();

    const history = [];

    historySnapshot.forEach((child) => {
      history.push(child.val());
    });

    return res.status(200).json({
      success: true,
      latest: latestSnapshot.exists()
        ? latestSnapshot.val()
        : null,
      history
    });

  } catch (error) {
    console.error("Latest API error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve readings"
    });
  }
}
