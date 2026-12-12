const admin = require("firebase-admin");
const { AccessToken } = require("livekit-server-sdk");

function firebaseAdmin() {
  if (!admin.apps.length) {
    const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!rawServiceAccount) throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is not configured");
    const serviceAccount = JSON.parse(rawServiceAccount);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: process.env.FIREBASE_DATABASE_URL
    });
  }
  return admin;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: { Allow: "POST" }, body: "POST required" };
  }

  try {
    const headers = event.headers || {};
    const authHeader = headers.authorization || headers.Authorization || "";
    const match = authHeader.match(/^Bearer (.+)$/);
    if (!match) {
      return { statusCode: 401, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "Missing Firebase ID token" }) };
    }

    let body;
    try { body = JSON.parse(event.body || "{}"); }
    catch { return { statusCode: 400, body: JSON.stringify({ error: "Invalid JSON body" }) }; }

    const roomName = String(body.roomName || "").trim().toUpperCase();
    const displayName = String(body.displayName || "Player").trim().slice(0, 32) || "Player";
    if (!/^[A-Z0-9]{6}$/.test(roomName)) {
      return { statusCode: 400, body: JSON.stringify({ error: "Invalid room code" }) };
    }

    const firebase = firebaseAdmin();
    const decoded = await firebase.auth().verifyIdToken(match[1]);
    const membership = await firebase.database()
      .ref(`rooms/${roomName}/players/${decoded.uid}`)
      .get();

    if (!membership.exists()) {
      return { statusCode: 403, body: JSON.stringify({ error: "You are not a member of this room" }) };
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const serverUrl = process.env.LIVEKIT_URL;
    if (!apiKey || !apiSecret || !serverUrl) {
      throw new Error("LiveKit environment variables are not configured");
    }

    const token = new AccessToken(apiKey, apiSecret, {
      identity: decoded.uid,
      name: displayName,
      ttl: "2h"
    });
    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true
    });

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      body: JSON.stringify({ serverUrl, participantToken: await token.toJwt() })
    };
  } catch (error) {
    console.error("createVoiceToken failed", error);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Could not create voice token" })
    };
  }
};
