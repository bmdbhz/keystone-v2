/* ===== KEYSTONE v2 - MAIN ENTRY POINT ===== */

/**
 * Initialize app when DOM is ready
 */
document.addEventListener('DOMContentLoaded', async () => {
  console.log('Keystone v2 starting...');

  // Wait for Supabase to be ready
  while (!window.supabase) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Initialize the app
  await app.init();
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
