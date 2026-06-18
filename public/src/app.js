/* ===== KEYSTONE v2 - APP STATE & ROUTING ===== */

/**
 * App state and router
 */
const app = {
  // Current user
  user: null,

  // Current view state
  view: 'login', // login, projects, project-detail, daily-log
  projectId: null,
  logId: null,
  selectedDate: null,

  // Data cache
  projects: [],
  currentProject: null,
  dailyLogs: [],
  currentLog: null,

  // Initialize app
  async init() {
    console.log('Initializing Keystone app...');

    try {
      // Initialize Supabase
      initSupabase();

      // Check if user is logged in
      const user = await checkAuth().catch(err => {
        console.error('Auth check failed:', err);
        return null;
      });

      if (user) {
        console.log('User authenticated:', user.email);
        this.user = user;
        this.view = 'projects';
        await this.loadProjects();
      } else {
        console.log('No authenticated user found');
        this.view = 'login';
      }
    } catch (error) {
      console.error('App initialization error:', error);
      this.view = 'login';
    }

    this.render();
  },

  // Navigate to view
  async goto(view, options = {}) {
    this.view = view;
    this.projectId = options.projectId || null;
    this.logId = options.logId || null;
    this.selectedDate = options.selectedDate || getTodayISO();

    // Load data based on view
    if (view === 'project-detail' && this.projectId) {
      await this.loadProject(this.projectId);
      await this.loadDailyLogs(this.projectId);
    } else if (view === 'daily-log' && this.logId) {
      await this.loadDailyLog(this.logId);
    }

    this.render();
  },

  // Load all projects
  async loadProjects() {
    try {
      this.projects = await getProjects(this.user.id);
    } catch (error) {
      console.error('Error loading projects:', error);
      this.showToast('Failed to load projects', 'error');
    }
  },

  // Load single project
  async loadProject(projectId) {
    try {
      this.currentProject = await getProject(projectId);
    } catch (error) {
      console.error('Error loading project:', error);
      this.showToast('Failed to load project', 'error');
    }
  },

  // Load daily logs
  async loadDailyLogs(projectId) {
    try {
      this.dailyLogs = await getDailyLogs(projectId);
    } catch (error) {
      console.error('Error loading daily logs:', error);
      this.showToast('Failed to load daily logs', 'error');
    }
  },

  // Load single daily log
  async loadDailyLog(logId) {
    try {
      this.currentLog = await getDailyLog(logId);
    } catch (error) {
      console.error('Error loading daily log:', error);
      this.showToast('Failed to load daily log', 'error');
    }
  },

  // Create new project
  async createProject(projectData) {
    try {
      const project = await createProject(this.user.id, projectData);
      this.projects.push(project);
      this.showToast('Project created successfully', 'success');
      return project;
    } catch (error) {
      console.error('Error creating project:', error);
      this.showToast('Failed to create project', 'error');
      throw error;
    }
  },

  // Update project
  async updateProject(projectId, updates) {
    try {
      const project = await updateProject(projectId, updates);
      const index = this.projects.findIndex(p => p.id === projectId);
      if (index !== -1) {
        this.projects[index] = project;
      }
      if (this.currentProject?.id === projectId) {
        this.currentProject = project;
      }
      this.showToast('Project updated', 'success');
      return project;
    } catch (error) {
      console.error('Error updating project:', error);
      this.showToast('Failed to update project', 'error');
      throw error;
    }
  },

  // Create daily log
  async createDailyLog(projectId, logData) {
    try {
      const log = await createDailyLog(projectId, logData);
      this.dailyLogs.unshift(log);
      this.showToast('Daily log created', 'success');
      return log;
    } catch (error) {
      console.error('Error creating daily log:', error);
      this.showToast('Failed to create daily log', 'error');
      throw error;
    }
  },

  // Update daily log
  async updateDailyLog(logId, updates) {
    try {
      const log = await updateDailyLog(logId, updates);
      const index = this.dailyLogs.findIndex(l => l.id === logId);
      if (index !== -1) {
        this.dailyLogs[index] = log;
      }
      if (this.currentLog?.id === logId) {
        this.currentLog = log;
      }
      this.showToast('Daily log updated', 'success');
      return log;
    } catch (error) {
      console.error('Error updating daily log:', error);
      this.showToast('Failed to update daily log', 'error');
      throw error;
    }
  },

  // Show toast notification
  showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) {
      const container = document.createElement('div');
      container.id = 'toast';
      document.body.appendChild(container);
    }

    const toastEl = document.getElementById('toast');
    toastEl.textContent = message;
    toastEl.className = `toast show ${type}`;

    setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3000);
  },

  // Main render method
  render() {
    const app = document.getElementById('app');
    if (!app) return;

    let html = '';

    switch (this.view) {
      case 'login':
        html = renderLogin();
        break;
      case 'projects':
        html = renderProjects(this.projects);
        break;
      case 'project-form':
        html = renderProjectForm(this.currentProject);
        break;
      case 'project-detail':
        html = renderProjectDetail(this.currentProject, this.dailyLogs);
        break;
      case 'daily-log':
        html = renderDailyLog(this.currentLog, this.currentProject);
        break;
      default:
        html = renderLogin();
    }

    app.innerHTML = html;
    attachEventListeners();
  }
};

/**
 * Attach event listeners to current DOM
 */
function attachEventListeners() {
  // Auth listeners
  const loginBtn = document.getElementById('login-btn');
  if (loginBtn) {
    loginBtn.addEventListener('click', handleLogin);
  }

  const signupBtn = document.getElementById('signup-btn');
  if (signupBtn) {
    signupBtn.addEventListener('click', handleSignup);
  }

  const toggleSignupBtn = document.getElementById('toggle-signup');
  if (toggleSignupBtn) {
    toggleSignupBtn.addEventListener('click', toggleSignupForm);
  }

  // Project listeners
  const newProjectBtn = document.getElementById('new-project-btn');
  if (newProjectBtn) {
    newProjectBtn.addEventListener('click', () => app.goto('project-form'));
  }

  const saveProjectBtn = document.getElementById('save-project-btn');
  if (saveProjectBtn) {
    saveProjectBtn.addEventListener('click', handleSaveProject);
  }

  const projectCards = document.querySelectorAll('[data-action="open-project"]');
  projectCards.forEach(card => {
    card.addEventListener('click', (e) => {
      const projectId = e.currentTarget.dataset.projectId;
      app.goto('project-detail', { projectId });
    });
  });

  // Daily log listeners
  const newDailyLogBtn = document.getElementById('new-daily-log-btn');
  if (newDailyLogBtn) {
    newDailyLogBtn.addEventListener('click', handleNewDailyLog);
  }

  const createDailyLogBtn = document.getElementById('create-daily-log-btn');
  if (createDailyLogBtn) {
    createDailyLogBtn.addEventListener('click', handleCreateDailyLog);
  }

  // Calendar listeners
  const calendarDays = document.querySelectorAll('[data-action="select-date"]');
  calendarDays.forEach(day => {
    day.addEventListener('click', (e) => {
      const date = e.currentTarget.dataset.date;
      app.selectedDate = date;
      handleSelectDate(date);
    });
  });

  // Navigation
  const backBtn = document.getElementById('back-btn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (app.view === 'project-detail' || app.view === 'daily-log') {
        app.goto('projects');
      } else if (app.view === 'project-form') {
        app.goto('projects');
      }
    });
  }

  const homeBtn = document.getElementById('home-btn');
  if (homeBtn) {
    homeBtn.addEventListener('click', () => app.goto('projects'));
  }

  // Logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }

  // Add person/tool/delay listeners
  const addPersonBtn = document.getElementById('add-person-btn');
  if (addPersonBtn) {
    addPersonBtn.addEventListener('click', handleAddPerson);
  }

  const addToolBtn = document.getElementById('add-tool-btn');
  if (addToolBtn) {
    addToolBtn.addEventListener('click', handleAddTool);
  }

  const addDelayBtn = document.getElementById('add-delay-btn');
  if (addDelayBtn) {
    addDelayBtn.addEventListener('click', handleAddDelay);
  }

  const addActivityBtn = document.getElementById('add-activity-btn');
  if (addActivityBtn) {
    addActivityBtn.addEventListener('click', handleAddActivity);
  }

  // Delete buttons
  const deleteButtons = document.querySelectorAll('[data-action="delete"]');
  deleteButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const type = e.currentTarget.dataset.type;
      const id = e.currentTarget.dataset.id;
      handleDeleteItem(type, id);
    });
  });
}

/**
 * Helper to get days with logs
 */
function getDaysWithLogs(dailyLogs) {
  return new Set(dailyLogs.map(log => log.log_date));
}

/**
 * Export for use in other modules
 */
window.app = app;
window.attachEventListeners = attachEventListeners;
window.getDaysWithLogs = getDaysWithLogs;
