/**
 * test-simulator.js
 * Simulates ESP32 water flow updates for multiple users
 */

const axios = require("axios");

/* ================= CONFIG ================= */
const SERVER_URL = "http://localhost:3001/api/water-usage"; 
// ⚠️ Change to LAN IP if backend is on another machine

/* ================= USERS ================= */
const USERS = [
  { userId: "1", borewellNo: "BW001" },
  { userId: "2", borewellNo: "BW002" },
  { userId: "3", borewellNo: "BW003" }
];

/* ================= SIMULATION SETTINGS ================= */
// liters per update (delta)
const MIN_LITERS = 20;   // very slow flow
const MAX_LITERS = 25;   // fast flow

// interval in milliseconds
const INTERVAL = 2000;

/* ================= STATE ================= */
let counters = USERS.map(() => 0); // track each user separately
let running = true;

/* ================= SIMULATOR FUNCTION ================= */
async function sendFakeFlow(user, index) {
  if (!running) return;

  const litersUsed = Math.random() * (MAX_LITERS - MIN_LITERS) + MIN_LITERS;

  const payload = {
    userId: user.userId,
    borewellNo: user.borewellNo,
    litersUsed: Number(litersUsed.toFixed(3))
  };

  try {
    const res = await axios.post(SERVER_URL, payload);
    const data = res.data?.data;

    console.log(
      `User ${user.userId} | #${++counters[index]}  Sent: ${payload.litersUsed} L  | ` +
      `Used: ${data.usedToday.toFixed(2)} / ${data.dailyLimit} L  | ` +
      `Status: ${data.status}`
    );

    if (data.status === "exceeded") {
      console.log(`🚨 User ${user.userId} LIMIT EXCEEDED – stopping simulator for this user`);
      // stop this user by removing from interval
      clearInterval(user.interValRef);
    }

  } catch (err) {
    console.error(`❌ User ${user.userId} error:`, err.message);
  }
}

/* ================= START SIMULATION ================= */
console.log("🚰 Multi-User Water Flow Simulator Started");
console.log("Press CTRL + C to stop\n");

USERS.forEach((user, index) => {
  user.interValRef = setInterval(() => sendFakeFlow(user, index), INTERVAL);
});