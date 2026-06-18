/* ===== KEYSTONE v2 - AUTH MODULE ===== */

let showSignup = false;

/**
 * Render login/signup view
 */
function renderLogin() {
  return `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <div class="auth-logo">🔑</div>
          <h1 class="auth-title">Keystone</h1>
          <p class="auth-subtitle">Subcontractor Project Hub</p>
        </div>

        ${!showSignup ? renderLoginForm() : renderSignupForm()}
      </div>
    </div>
  `;
}

/**
 * Render login form
 */
function renderLoginForm() {
  return `
    <form class="auth-form" id="login-form">
      <input
        type="email"
        id="login-email"
        class="auth-input"
        placeholder="Email address"
        required
      >
      <input
        type="password"
        id="login-password"
        class="auth-input"
        placeholder="Password"
        required
      >
      <button type="button" id="login-btn" class="btn primary block">
        Sign in
      </button>
    </form>

    <div class="auth-footer">
      Don't have an account?
      <a id="toggle-signup">Sign up here</a>
    </div>
  `;
}

/**
 * Render signup form
 */
function renderSignupForm() {
  return `
    <form class="auth-form" id="signup-form">
      <input
        type="text"
        id="signup-business"
        class="auth-input"
        placeholder="Your business name"
        required
      >
      <input
        type="email"
        id="signup-email"
        class="auth-input"
        placeholder="Email address"
        required
      >
      <input
        type="password"
        id="signup-password"
        class="auth-input"
        placeholder="Password (min 6 characters)"
        required
      >
      <input
        type="password"
        id="signup-password-confirm"
        class="auth-input"
        placeholder="Confirm password"
        required
      >
      <button type="button" id="signup-btn" class="btn primary block">
        Create account
      </button>
    </form>

    <div class="auth-footer">
      Already have an account?
      <a id="toggle-signup">Sign in here</a>
    </div>
  `;
}

/**
 * Handle login
 */
async function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById('login-email')?.value.trim();
  const password = document.getElementById('login-password')?.value;

  if (!email || !password) {
    app.showToast('Please enter email and password', 'error');
    return;
  }

  if (!validateEmail(email)) {
    app.showToast('Please enter a valid email', 'error');
    return;
  }

  try {
    await signIn(email, password);
    app.user = await checkAuth();
    app.view = 'projects';
    await app.loadProjects();
    app.render();
    app.showToast('Welcome back!', 'success');
  } catch (error) {
    console.error('Login error:', error);
    app.showToast(error.message || 'Login failed', 'error');
  }
}

/**
 * Handle signup
 */
async function handleSignup(e) {
  e.preventDefault();

  const businessName = document.getElementById('signup-business')?.value.trim();
  const email = document.getElementById('signup-email')?.value.trim();
  const password = document.getElementById('signup-password')?.value;
  const passwordConfirm = document.getElementById('signup-password-confirm')?.value;

  if (!businessName || !email || !password || !passwordConfirm) {
    app.showToast('Please fill in all fields', 'error');
    return;
  }

  if (!validateEmail(email)) {
    app.showToast('Please enter a valid email', 'error');
    return;
  }

  if (password.length < 6) {
    app.showToast('Password must be at least 6 characters', 'error');
    return;
  }

  if (password !== passwordConfirm) {
    app.showToast('Passwords do not match', 'error');
    return;
  }

  try {
    await signUp(email, password, businessName);
    app.showToast('Account created! Please check your email to confirm.', 'success');
    showSignup = false;
    app.render();
  } catch (error) {
    console.error('Signup error:', error);
    app.showToast(error.message || 'Signup failed', 'error');
  }
}

/**
 * Toggle signup/login form
 */
function toggleSignupForm(e) {
  e.preventDefault();
  showSignup = !showSignup;
  app.render();
}

/**
 * Handle logout
 */
async function handleLogout(e) {
  e.preventDefault();

  try {
    await signOut();
    app.user = null;
    app.view = 'login';
    showSignup = false;
    app.render();
    app.showToast('Logged out successfully', 'success');
  } catch (error) {
    console.error('Logout error:', error);
    app.showToast('Logout failed', 'error');
  }
}

/**
 * Export functions
 */
window.renderLogin = renderLogin;
window.handleLogin = handleLogin;
window.handleSignup = handleSignup;
window.toggleSignupForm = toggleSignupForm;
window.handleLogout = handleLogout;
