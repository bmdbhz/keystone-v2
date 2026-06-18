/* ===== KEYSTONE v2 - PROJECTS MODULE ===== */

/**
 * Render projects list
 */
function renderProjects(projects) {
  return `
    <div class="header">
      <div class="header-content">
        <div class="header-brand">
          <span>🔑</span>
          <span>Keystone</span>
        </div>
        <div class="header-nav">
          <button id="logout-btn" class="btn ghost">Logout</button>
        </div>
      </div>
    </div>

    <div class="main-content">
      <div class="page-header">
        <h1 class="page-title">Projects</h1>
        <p class="page-subtitle">Manage your subcontractor projects</p>
      </div>

      ${projects.length === 0 ? renderEmptyProjects() : renderProjectsList(projects)}

      <div class="mt-4">
        <button id="new-project-btn" class="btn primary block">
          + New Project
        </button>
      </div>
    </div>
  `;
}

/**
 * Render empty projects state
 */
function renderEmptyProjects() {
  return `
    <div class="empty-state">
      <div class="empty-state-icon">📁</div>
      <h2 class="empty-state-title">No projects yet</h2>
      <p class="empty-state-description">
        Create your first project to start logging daily work, tracking hours, and managing claims.
      </p>
    </div>
  `;
}

/**
 * Render projects list
 */
function renderProjectsList(projects) {
  return `
    <div class="grid grid-2 gap-2">
      ${projects.map(project => `
        <div class="project-card" data-action="open-project" data-project-id="${project.id}">
          <div class="project-card-header">
            <div>
              <h3 class="project-card-title">${escapeHtml(project.name)}</h3>
              <span class="badge ${project.status}">${capitalize(project.status)}</span>
            </div>
          </div>

          <div class="project-card-info">
            ${project.client_name ? `<div>📋 ${escapeHtml(project.client_name)}</div>` : ''}
            ${project.location ? `<div>📍 ${escapeHtml(project.location)}</div>` : ''}
          </div>

          <div class="project-card-meta">
            <span>Created: ${formatDate(project.created_at)}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

/**
 * Render project creation form
 */
function renderProjectForm(project = null) {
  const isEditing = !!project;

  return `
    <div class="header">
      <div class="header-content">
        <div class="header-brand">
          <span>🔑</span>
          <span>Keystone</span>
        </div>
        <div class="header-nav">
          <button id="home-btn" class="btn ghost">Projects</button>
          <button id="logout-btn" class="btn ghost">Logout</button>
        </div>
      </div>
    </div>

    <div class="main-content">
      <div class="mb-4">
        <button id="back-btn" class="btn ghost">← Back</button>
      </div>

      <div class="page-header">
        <h1 class="page-title">${isEditing ? 'Edit Project' : 'New Project'}</h1>
        <p class="page-subtitle">Create a new project to start tracking work</p>
      </div>

      <div class="card" style="max-width: 600px;">
        <form id="project-form">
          <div class="form-group">
            <label class="form-label">Project Name *</label>
            <input id="project-name" type="text" value="${isEditing ? escapeHtml(project.name) : ''}" placeholder="e.g., Oaklands Green - Stage 2" required>
          </div>

          <div class="form-group">
            <label class="form-label">Status</label>
            <select id="project-status">
              <option value="draft" ${!isEditing || project.status === 'draft' ? 'selected' : ''}>Draft</option>
              <option value="in_progress" ${isEditing && project.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
              <option value="stood_down" ${isEditing && project.status === 'stood_down' ? 'selected' : ''}>Stood Down</option>
              <option value="completed" ${isEditing && project.status === 'completed' ? 'selected' : ''}>Completed</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Contractor Name</label>
            <input id="project-biz" type="text" value="${isEditing && project.biz ? escapeHtml(project.biz) : ''}" placeholder="Your business name">
          </div>

          <div class="form-group">
            <label class="form-label">Client Name</label>
            <input id="project-client" type="text" value="${isEditing && project.client_name ? escapeHtml(project.client_name) : ''}" placeholder="Client or company name">
          </div>

          <div class="form-group">
            <label class="form-label">Location</label>
            <input id="project-location" type="text" value="${isEditing && project.location ? escapeHtml(project.location) : ''}" placeholder="Project location">
          </div>

          <div class="form-group">
            <label class="form-label">Scope of Work</label>
            <textarea id="project-scope" placeholder="What will be done on this project?">${isEditing && project.project_details?.[0]?.scope_of_work ? escapeHtml(project.project_details[0].scope_of_work) : ''}</textarea>
          </div>

          <div class="form-actions">
            <button type="button" id="back-btn" class="btn ghost">Cancel</button>
            <button type="button" id="save-project-btn" class="btn primary">
              ${isEditing ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

/**
 * Render project detail view
 */
function renderProjectDetail(project, dailyLogs) {
  if (!project) {
    return `
      <div class="header">
        <div class="header-content">
          <div class="header-brand">
            <span>🔑</span>
            <span>Keystone</span>
          </div>
          <div class="header-nav">
            <button id="logout-btn" class="btn ghost">Logout</button>
          </div>
        </div>
      </div>
      <div class="main-content">
        <div class="alert error">Project not found</div>
        <button id="back-btn" class="btn ghost">← Back to Projects</button>
      </div>
    `;
  }

  const daysWithLogs = getDaysWithLogs(dailyLogs);
  const [year, month, day] = (app.selectedDate || getTodayISO()).split('-').map(Number);
  const monthDays = getCalendarDays(year, month - 1);
  const selectedLog = dailyLogs.find(log => log.log_date === app.selectedDate);

  return `
    <div class="header">
      <div class="header-content">
        <div class="header-brand">
          <span>🔑</span>
          <span>Keystone</span>
        </div>
        <div class="header-nav">
          <button id="home-btn" class="btn ghost">Projects</button>
          <button id="logout-btn" class="btn ghost">Logout</button>
        </div>
      </div>
    </div>

    <div class="main-content">
      <div class="mb-4">
        <button id="back-btn" class="btn ghost">← Back to Projects</button>
      </div>

      <div class="page-header">
        <h1 class="page-title">${escapeHtml(project.name)}</h1>
        <p class="page-subtitle">
          <span class="badge ${project.status}">${capitalize(project.status)}</span>
          ${project.client_name ? `<span class="text-secondary ml-2">• ${escapeHtml(project.client_name)}</span>` : ''}
        </p>
      </div>

      <div class="grid grid-2 gap-3 mb-4">
        <div class="card">
          <h3 class="text-secondary" style="font-size: 12px; text-transform: uppercase; margin-bottom: 8px;">Status</h3>
          <p class="text-primary" style="font-size: 18px; font-weight: 700;">${capitalize(project.status)}</p>
        </div>
        <div class="card">
          <h3 class="text-secondary" style="font-size: 12px; text-transform: uppercase; margin-bottom: 8px;">Daily Logs</h3>
          <p class="text-primary" style="font-size: 18px; font-weight: 700;">${dailyLogs.length}</p>
        </div>
      </div>

      <!-- Calendar -->
      <div class="card mb-4">
        <h3 class="mb-3">📅 Calendar</h3>
        ${renderCalendar(monthDays, daysWithLogs, app.selectedDate)}
      </div>

      <!-- Selected Day -->
      ${selectedLog ? renderDailyLogPreview(selectedLog) : renderNoLogForDate()}

      <button id="new-daily-log-btn" class="btn primary block mt-4">
        + Add Daily Log Entry
      </button>

      <!-- Project Info -->
      <div class="card mt-4">
        <h3 class="mb-3">Project Details</h3>
        ${project.project_details?.[0] ? `
          <div class="form-group">
            <label class="form-label">Scope of Work</label>
            <p class="text-secondary">${escapeHtml(project.project_details[0].scope_of_work || 'Not specified')}</p>
          </div>
        ` : '<p class="text-secondary">No details added yet</p>'}
      </div>
    </div>
  `;
}

/**
 * Render calendar
 */
function renderCalendar(monthDays, daysWithLogs, selectedDate) {
  const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return `
    <div class="calendar">
      <div class="calendar-header">
        <div class="calendar-nav">
          <button class="btn ghost sm">←</button>
          <div class="calendar-title">${getMonthYear(monthDays[0].date)}</div>
          <button class="btn ghost sm">→</button>
        </div>
      </div>

      <div class="calendar-grid">
        ${dayHeaders.map(day => `<div class="calendar-day-header">${day}</div>`).join('')}
        ${monthDays.map(dayObj => {
          const isToday = dayObj.date === getTodayISO();
          const isSelected = dayObj.date === selectedDate;
          const hasLog = daysWithLogs.has(dayObj.date);
          const classes = [
            'calendar-day',
            !dayObj.isCurrentMonth && 'other-month',
            isToday && 'today',
            isSelected && 'selected',
            hasLog && 'has-log'
          ].filter(Boolean).join(' ');

          return `
            <button
              class="${classes}"
              data-action="select-date"
              data-date="${dayObj.date}"
            >
              ${dayObj.day}
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

/**
 * Render daily log preview
 */
function renderDailyLogPreview(log) {
  return `
    <div class="card mb-4">
      <div class="mb-3">
        <h3>${getDayOfWeek(log.log_date)}, ${formatDate(log.log_date)}</h3>
      </div>

      <div class="grid grid-2 gap-2 mb-4">
        <div>
          <label class="form-label">Weather</label>
          <p class="text-secondary">${log.weather || 'Not recorded'}</p>
        </div>
        <div>
          <label class="form-label">Status</label>
          <span class="badge ${log.status}">${log.status === 'draft' ? 'Draft' : 'Submitted'}</span>
        </div>
      </div>

      <div class="mb-4">
        <label class="form-label">People on Site</label>
        ${log.daily_log_people?.length ? `
          <div class="log-items">
            ${log.daily_log_people.map(p => `
              <div class="log-item">
                <div class="log-item-content">
                  <div class="log-item-title">${escapeHtml(p.person_name)}</div>
                  <div class="log-item-subtitle">${p.hours} hours ${p.role ? '• ' + p.role : ''}</div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : '<p class="text-secondary">None recorded</p>'}
      </div>

      <div class="mb-4">
        <label class="form-label">Tools & Machinery</label>
        ${log.daily_log_tools?.length ? `
          <div class="log-items">
            ${log.daily_log_tools.map(t => `
              <div class="log-item">
                <div class="log-item-content">
                  <div class="log-item-title">${escapeHtml(t.tool_name)}</div>
                  <div class="log-item-subtitle">${t.hours} hours ${t.stood_down ? '• STOOD DOWN' : ''}</div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : '<p class="text-secondary">None recorded</p>'}
      </div>

      <button class="btn primary block" onclick="app.goto('daily-log', { logId: '${log.id}' })">
        View Full Log
      </button>
    </div>
  `;
}

/**
 * Render no log for date
 */
function renderNoLogForDate() {
  return `
    <div class="card mb-4">
      <div class="empty-state">
        <div class="empty-state-icon">📝</div>
        <p class="empty-state-description">No daily log for ${formatDate(app.selectedDate)}</p>
      </div>
    </div>
  `;
}

/**
 * Handle new daily log click
 */
function handleNewDailyLog(e) {
  e.preventDefault();
  app.goto('daily-log', {
    logId: 'new',
    projectId: app.projectId,
    selectedDate: app.selectedDate || getTodayISO()
  });
}

/**
 * Handle create daily log
 */
async function handleCreateDailyLog(e) {
  e.preventDefault();

  const weather = document.getElementById('weather-select')?.value;
  const summary = document.getElementById('log-summary')?.value.trim();
  const logDate = app.selectedDate || getTodayISO();

  try {
    const log = await app.createDailyLog(app.projectId, {
      log_date: logDate,
      weather: weather,
      summary: summary
    });

    app.logId = log.id;
    app.goto('daily-log', { logId: log.id, projectId: app.projectId });
  } catch (error) {
    console.error('Error creating daily log:', error);
  }
}

/**
 * Handle select date
 */
function handleSelectDate(date) {
  app.selectedDate = date;
  app.currentLog = app.dailyLogs.find(log => log.log_date === date) || null;
  app.render();
}

/**
 * Helper to escape HTML
 */
function escapeHtml(text) {
  if (!text) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Handle save project
 */
async function handleSaveProject(e) {
  e.preventDefault();

  const name = document.getElementById('project-name')?.value.trim();
  const status = document.getElementById('project-status')?.value;
  const biz = document.getElementById('project-biz')?.value.trim();
  const client_name = document.getElementById('project-client')?.value.trim();
  const location = document.getElementById('project-location')?.value.trim();
  const scope = document.getElementById('project-scope')?.value.trim();

  if (!name) {
    app.showToast('Project name is required', 'error');
    return;
  }

  try {
    const projectData = {
      name,
      status,
      biz,
      client_name,
      location,
      details: {
        scope_of_work: scope,
        contract_terms: {}
      }
    };

    if (app.projectId) {
      await app.updateProject(app.projectId, projectData);
    } else {
      await app.createProject(projectData);
    }

    app.goto('projects');
  } catch (error) {
    console.error('Error saving project:', error);
    app.showToast('Failed to save project', 'error');
  }
}

/**
 * Handle new project
 */
function handleNewProject(e) {
  e.preventDefault();
  app.goto('project-form');
}

/**
 * Export functions
 */
window.renderProjects = renderProjects;
window.renderProjectForm = renderProjectForm;
window.renderProjectDetail = renderProjectDetail;
window.renderCalendar = renderCalendar;
window.handleNewProject = handleNewProject;
window.handleSaveProject = handleSaveProject;
window.handleNewDailyLog = handleNewDailyLog;
window.handleCreateDailyLog = handleCreateDailyLog;
window.handleSelectDate = handleSelectDate;
