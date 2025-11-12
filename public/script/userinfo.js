import { initializeApp } from "https://www.gstatic.com/firebasejs/10.6.0/firebase-app.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/10.6.0/firebase-database.js";

// Same Firebase config used elsewhere
const firebaseConfig = {
  apiKey: "AIzaSyBpDJsP6ewZqYR_sTXYsBnt0gaNuYJx0bU",
  authDomain: "free-mock-test-online.firebaseapp.com",
  databaseURL: "https://free-mock-test-online-default-rtdb.firebaseio.com/",
  projectId: "free-mock-test-online",
  storageBucket: "free-mock-test-online.firebasestorage.app",
  messagingSenderId: "506953873309",
  appId: "1:506953873309:web:699e3785bb74809496a174",
  measurementId: "G-94J89P5K6D"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const profileEl = document.getElementById('profile');

async function loadProfile() {
  const userId = localStorage.getItem('userId');
  if (!userId) {
    profileEl.innerHTML = '<p>No user signed in. Please go back and sign in.</p>';
    return;
  }

  try {
    const snapshot = await get(ref(db, `users/${userId}`));
    if (!snapshot.exists()) {
      profileEl.innerHTML = '<p>User data not found in database.</p>';
      return;
    }
    const data = snapshot.val();
    profileEl.innerHTML = `
      <p><strong>Name:</strong> ${data.name || '-'} </p>
      <p><strong>Email:</strong> ${data.email || '-'} </p>
      <p><strong>Phone:</strong> ${data.phoneNumber || '-'} </p>
      <p><strong>UID:</strong> ${data.uid}</p>
    `;
  } catch (err) {
    console.error('Error fetching user data:', err);
    profileEl.innerHTML = '<p>Error loading user data. Check console.</p>';
  }
}

loadProfile();
