// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.6.0/firebase-app.js";
import { getDatabase, ref, set, push, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.6.0/firebase-database.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.6.0/firebase-analytics.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.6.0/firebase-auth.js";

// Enable more detailed error logging
console.log("Firebase script initializing...");

console.log("Firebase script loading...");

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
try {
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

    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    console.log("Firebase initialized successfully");

    const analytics = getAnalytics(app);
    console.log("Analytics initialized");

    // Get a reference to the database service
    const database = getDatabase(app);
    console.log("Database reference obtained");

    // Initialize Auth
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();

    // Helpers
    const saveUserToDatabase = async (user) => {
      if (!user || !user.uid) return null;
      const usersRef = ref(database, `users/${user.uid}`);
      const userData = {
        uid: user.uid,
        name: user.displayName || null,
        email: user.email || null,
        createdAt: serverTimestamp()
      };
      await set(usersRef, userData);
      return userData;
    };

    // Update UI after sign-in
    function showUserInfo(user) {
      const userInfo = document.getElementById('userInfo');
      const namePrompt = document.getElementById('namePrompt');
      const testSection = document.getElementById('testSection');
      if (!user) {
        if (userInfo) userInfo.style.display = 'none';
        if (namePrompt) namePrompt.style.display = 'block';
        if (testSection) {
          testSection.style.display = 'none';
          testSection.classList.remove('logged-in');
        }
        return;
      }

      if (userInfo) {
        userInfo.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><div><strong>${user.displayName || user.email}</strong><br><small class='text-muted'>${user.email || ''}</small></div><button id='signOutBtn' class='btn btn-sm btn-outline-primary'>Sign out</button></div>`;
        userInfo.style.display = 'block';
      }

      if (namePrompt) namePrompt.style.display = 'none';
      if (testSection) {
        testSection.style.display = 'flex';
        testSection.classList.add('logged-in');
      }

      // attach sign out
      const signOutBtn = document.getElementById('signOutBtn');
      if (signOutBtn) {
        signOutBtn.addEventListener('click', async () => {
          await signOut(auth);
          localStorage.removeItem('userId');
          localStorage.removeItem('username');
          showUserInfo(null);
        });
      }
    }

    // Google sign-in
    const googleSignInBtn = document.getElementById('googleSignInBtn');
    if (googleSignInBtn) {
      googleSignInBtn.addEventListener('click', async () => {
        try {
          const result = await signInWithPopup(auth, provider);
          const user = result.user;
          await saveUserToDatabase(user);
          localStorage.setItem('userId', user.uid);
          localStorage.setItem('username', user.displayName || user.email || 'User');
          showUserInfo(user);
        } catch (err) {
          console.error('Google sign-in error:', err);
          const userInfo = document.getElementById('userInfo');
          if (userInfo) {
            // unauthorized-domain is common when testing locally without adding the origin to Firebase
            if (err && err.code === 'auth/unauthorized-domain') {
              const origin = (typeof window !== 'undefined' && window.location && window.location.origin) ? window.location.origin : 'your-site-origin';
              const consoleUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`;
              userInfo.innerHTML = `
                <div class='text-danger'>Google sign-in failed: <strong>unauthorized domain</strong>.</div>
                <div class='small mt-2'>Add the domain below to <em>Authorized domains</em> in Firebase Console (Authentication → Sign-in method → Authorized domains).</div>
                <div class='mt-2 p-2 bg-light border rounded'>
                  <div><strong>Current origin:</strong></div>
                  <div id='originValue' style='word-break:break-all;'>${origin}</div>
                  <div class='mt-2'>
                    <button id='copyOriginBtn' class='btn btn-sm btn-outline-secondary'>Copy origin</button>
                    <a class='btn btn-sm btn-outline-primary ms-2' href='${consoleUrl}' target='_blank' rel='noopener'>Open Firebase Auth console</a>
                  </div>
                </div>
                <div class='mt-2 small text-muted'>When testing locally, also add <code>http://localhost:8000</code> (or your host/port).</div>
              `;
              userInfo.style.display = 'block';
              setTimeout(() => {
                const copyBtn = document.getElementById('copyOriginBtn');
                const originEl = document.getElementById('originValue');
                if (copyBtn && originEl) {
                  copyBtn.addEventListener('click', async () => {
                    try {
                      await navigator.clipboard.writeText(originEl.textContent || '');
                      copyBtn.textContent = 'Copied';
                      setTimeout(() => copyBtn.textContent = 'Copy origin', 1800);
                    } catch (e) {
                      console.warn('Copy failed', e);
                      copyBtn.textContent = 'Copy failed';
                    }
                  });
                }
              }, 50);
            } else {
              userInfo.innerHTML = `<div class='text-danger'>Google sign-in failed. See console for details.</div>`;
              userInfo.style.display = 'block';
            }
          }
        }
      });
    }

    // --- Email / Password auth handlers ---
    const emailInput = document.getElementById('emailInput');
    const passwordInput = document.getElementById('passwordInput');
    const emailSignUpBtn = document.getElementById('emailSignUpBtn');
    const emailSignInBtn = document.getElementById('emailSignInBtn');
    const resetPasswordBtn = document.getElementById('resetPasswordBtn');
    const authMessage = document.getElementById('authMessage');

    function showAuthMessage(html, isError = false) {
      const target = authMessage || document.getElementById('userInfo');
      if (!target) return;
      target.innerHTML = html;
      target.className = isError ? 'text-danger small' : 'text-success small';
    }

    async function handleEmailSignUp() {
      const email = emailInput && emailInput.value && emailInput.value.trim();
      const password = passwordInput && passwordInput.value;
      if (!email || !password) { showAuthMessage('Please enter email and password.', true); return; }
      if (password.length < 6) { showAuthMessage('Password must be at least 6 characters.', true); return; }
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const user = cred.user;
        await saveUserToDatabase(user);
        localStorage.setItem('userId', user.uid);
        localStorage.setItem('username', user.displayName || user.email || 'User');
        showUserInfo(user);
        showAuthMessage('Account created and signed in.');
      } catch (err) {
        console.error('Email sign-up error:', err);
        showAuthMessage(err.message || 'Sign-up failed. See console.', true);
      }
    }

    async function handleEmailSignIn() {
      const email = emailInput && emailInput.value && emailInput.value.trim();
      const password = passwordInput && passwordInput.value;
      if (!email || !password) { showAuthMessage('Please enter email and password.', true); return; }
      try {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const user = cred.user;
        await saveUserToDatabase(user);
        localStorage.setItem('userId', user.uid);
        localStorage.setItem('username', user.displayName || user.email || 'User');
        showUserInfo(user);
        showAuthMessage('Signed in successfully.');
      } catch (err) {
        console.error('Email sign-in error:', err);
        showAuthMessage(err.message || 'Sign-in failed. See console.', true);
      }
    }

    async function handlePasswordReset() {
      const email = emailInput && emailInput.value && emailInput.value.trim();
      if (!email) { showAuthMessage('Enter your email to reset password.', true); return; }
      try {
        await sendPasswordResetEmail(auth, email);
        showAuthMessage('Password reset email sent (check your inbox).');
      } catch (err) {
        console.error('Password reset error:', err);
        showAuthMessage(err.message || 'Reset failed. See console.', true);
      }
    }

    if (emailSignUpBtn) emailSignUpBtn.addEventListener('click', handleEmailSignUp);
    if (emailSignInBtn) emailSignInBtn.addEventListener('click', handleEmailSignIn);
    if (resetPasswordBtn) resetPasswordBtn.addEventListener('click', handlePasswordReset);

    // Phone authentication removed (not needed)

    // Track auth state changes and update UI
    onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log('User signed in:', user.uid);
        try {
          localStorage.setItem('userId', user.uid);
          localStorage.setItem('username', user.displayName || user.email || 'User');
        } catch (e) { console.warn('Could not write to localStorage', e); }
        showUserInfo(user);
      } else {
        console.log('No user signed in');
        showUserInfo(null);
      }
    });
    } catch (error) {
      console.log('Firebase initialization error: ' + error.message);
      console.log('There was an error initializing Firebase. Check the console for details.');
    }