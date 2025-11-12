// Simplified: rely on Firebase Auth to create and store user profile.
// This script makes the UI show the test section if a user is already signed in (stored in localStorage).
document.addEventListener('DOMContentLoaded', () => {
  const namePrompt = document.getElementById('namePrompt');
  const testSection = document.getElementById('testSection');
  const userInfo = document.getElementById('userInfo');

  const username = localStorage.getItem('username');
  if (username) {
    if (namePrompt) namePrompt.style.display = 'none';
    if (testSection) testSection.style.display = 'flex';
    if (userInfo) {
      userInfo.innerHTML = `<span style='font-weight:600;'>Welcome, ${username}!</span>`;
      userInfo.style.display = 'block';
    }
  } else {
    if (testSection) testSection.style.display = 'none';
  }
});