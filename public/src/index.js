/* ===== KEYSTONE v2 - MAIN ENTRY POINT ===== */

/**
 * Initialize app when DOM is ready
 */
document.addEventListener('DOMContentLoaded', async () => {
  console.log('Keystone v2 starting...');

  // Wait for Supabase SDK to load (max 5 seconds)
  let attempts = 0;
  while (!window.supabase && attempts < 50) {
    await new Promise(resolve => setTimeout(resolve, 100));
    attempts++;
  }

  if (!window.supabase) {
    console.error('Failed to load Supabase SDK');
    document.getElementById('app').innerHTML = '<div style="color:red;padding:20px;">Error: Failed to load Supabase SDK. Please refresh the page.</div>';
    return;
  }

  console.log('Supabase SDK loaded successfully');

  // Initialize the app
  try {
    await app.init();
  } catch (error) {
    console.error('Failed to initialize app:', error);
  }
});

/**
 * Global error handler
 */
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

/**
 * Unhandled promise rejection handler
 */
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});
