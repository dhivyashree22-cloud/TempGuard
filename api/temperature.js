
import { getFirebaseDatabase } from "./firebase.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    const token = req.headers["x-device-token"];

    if (
      !process.env.DEVICE_API_TOKEN ||
      token !== process.env.DEVICE_API_TOKEN
    ) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized device"
      });
    }

    const { deviceId, temperatureC } = req.body || {};

    if (
      deviceId !== "tempguard_01" ||
      typeof temperatureC !== "number" ||
      !Number.isFinite(temperatureC) ||
      temperatureC < -55 ||
      temperatureC > 125
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid temperature reading"
      });
    }

    const status =
      temperatureC >= 2 && temperatureC <= 8
        ? "NORMAL"
        : "EXCURSION";

    const db = getFirebaseDatabase();

    const reading = {
      deviceId,
      temperatureC,
      status,
      receivedAt: Date.now()
    };

    const deviceRef = db.ref(`devices/${deviceId}`);

    await deviceRef.child("latest").set(reading);

    await deviceRef.child("history").push(reading);

    return res.status(200).json({
      success: true,
      message: "Temperature saved",
      reading
    });

  } catch (error) {
    console.error("Temperature API error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not save temperature"
    });
  }
}
