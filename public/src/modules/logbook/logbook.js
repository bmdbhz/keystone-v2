/* ===== KEYSTONE v2 - LOGBOOK MODULE ===== */

/**
 * Render daily log entry/edit view
 */
function renderDailyLog(log, project) {
  if (!project) {
    return `
      <div class="header">
        <div class="header-content">
          <div class="header-brand">
            <span>🔑</span>
            <span>Keystone</span>
          </div>
        </div>
      </div>
      <div class="main-content">
        <div class="alert error">Project not found</div>
      </div>
    `;
  }

  const isNew = !log || !log.id;
  const logDate = log?.log_date || app.selectedDate || getTodayISO();
  const logStatus = log?.status || 'draft';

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
        <h1 class="page-title">${escapeHtml(project.name)}</h1>
        <p class="page-subtitle">
          ${getDayOfWeek(logDate)}, ${formatDate(logDate)}
          <span class="badge ${logStatus}" style="margin-left: 12px;">${logStatus === 'draft' ? 'Draft' : 'Submitted'}</span>
        </p>
      </div>

      <form id="daily-log-form" class="daily-log-form">
        <!-- Weather Section -->
        <div class="log-section">
          <div class="log-section-title">
            <span>☀️</span>
            Weather
          </div>
          <select id="weather-select" class="form-control">
            <option value="">Select weather</option>
            <option value="Fine" ${log?.weather === 'Fine' ? 'selected' : ''}>Fine</option>
            <option value="Overcast" ${log?.weather === 'Overcast' ? 'selected' : ''}>Overcast</option>
            <option value="Showers" ${log?.weather === 'Showers' ? 'selected' : ''}>Showers</option>
            <option value="Rain" ${log?.weather === 'Rain' ? 'selected' : ''}>Rain</option>
            <option value="Windy" ${log?.weather === 'Windy' ? 'selected' : ''}>Windy</option>
            <option value="Hot" ${log?.weather === 'Hot' ? 'selected' : ''}>Hot</option>
            <option value="Cold" ${log?.weather === 'Cold' ? 'selected' : ''}>Cold</option>
          </select>
        </div>

        <!-- People Section -->
        <div class="log-section">
          <div class="log-section-title">
            <span>👥</span>
            People on Site
          </div>
          <div class="log-items" id="people-list">
            ${log?.daily_log_people?.map((person, i) => `
              <div class="log-item" data-person-id="${person.id}">
                <div class="log-item-content">
                  <div class="log-item-title">${escapeHtml(person.person_name)}</div>
                  <div class="log-item-subtitle">${person.hours} hours ${person.role ? '• ' + person.role : ''}</div>
                </div>
                <div class="log-item-actions">
                  <button type="button" data-action="delete" data-type="person" data-id="${person.id}" class="btn ghost sm">✕</button>
                </div>
              </div>
            `).join('') || ''}
          </div>
          <button type="button" id="add-person-btn" class="add-button mt-2">+ Add person</button>
        </div>

        <!-- Tools & Machinery Section -->
        <div class="log-section">
          <div class="log-section-title">
            <span>🔧</span>
            Tools & Machinery
          </div>
          <div class="log-items" id="tools-list">
            ${log?.daily_log_tools?.map(tool => `
              <div class="log-item" data-tool-id="${tool.id}">
                <div class="log-item-content">
                  <div class="log-item-title">${escapeHtml(tool.tool_name)}</div>
                  <div class="log-item-subtitle">${tool.hours} hours ${tool.stood_down ? '• STOOD DOWN' : ''}</div>
                </div>
                <div class="log-item-actions">
                  <button type="button" data-action="delete" data-type="tool" data-id="${tool.id}" class="btn ghost sm">✕</button>
                </div>
              </div>
            `).join('') || ''}
          </div>
          <button type="button" id="add-tool-btn" class="add-button mt-2">+ Add tool/machinery</button>
        </div>

        <!-- Delays Section -->
        <div class="log-section">
          <div class="log-section-title">
            <span>⏱️</span>
            Delays
          </div>
          <div class="log-items" id="delays-list">
            ${log?.daily_log_delays?.map(delay => `
              <div class="log-item" data-delay-id="${delay.id}">
                <div class="log-item-content">
                  <div class="log-item-title">${escapeHtml(delay.description)}</div>
                  <div class="log-item-subtitle">${delay.hours} hours ${delay.claimable ? '• CLAIMABLE' : ''}</div>
                </div>
                <div class="log-item-actions">
                  <button type="button" data-action="delete" data-type="delay" data-id="${delay.id}" class="btn ghost sm">✕</button>
                </div>
              </div>
            `).join('') || ''}
          </div>
          <button type="button" id="add-delay-btn" class="add-button mt-2">+ Add delay</button>
        </div>

        <!-- Daily Activities Section -->
        <div class="log-section" style="grid-column: 1 / -1;">
          <div class="log-section-title">
            <span>📋</span>
            Daily Activities
          </div>
          <textarea id="log-summary" class="form-control" placeholder="Describe what was done today...">${log?.summary || ''}</textarea>
          <p class="form-hint">You can also add activities manually below</p>
        </div>

        <!-- Photos Section -->
        <div class="log-section" style="grid-column: 1 / -1;">
          <div class="log-section-title">
            <span>📷</span>
            Photos
          </div>
          <div id="photos-list" class="log-items">
            ${log?.daily_log_photos?.map(photo => `
              <div class="log-item" data-photo-id="${photo.id}">
                <div class="log-item-content">
                  <div class="log-item-title">Photo</div>
                  <div class="log-item-subtitle">${photo.file_path}</div>
                </div>
                <div class="log-item-actions">
                  <button type="button" data-action="delete" data-type="photo" data-id="${photo.id}" class="btn ghost sm">✕</button>
                </div>
              </div>
            `).join('') || ''}
          </div>
          <button type="button" id="add-photo-btn" class="add-button mt-2">+ Add photo</button>
          <p class="form-hint">Supports text, voice, camera, and photo uploads</p>
        </div>

        <!-- Form Actions -->
        <div class="form-actions" style="grid-column: 1 / -1; margin-top: 24px;">
          <button type="button" id="back-btn" class="btn ghost">Cancel</button>
          <button type="button" id="save-draft-btn" class="btn secondary">Save as Draft</button>
          <button type="button" id="submit-log-btn" class="btn primary">
            ${logStatus === 'draft' ? 'Submit to Client' : 'Update'}
          </button>
        </div>
      </form>
    </div>
  `;
}

/**
 * Handle add person
 */
function handleAddPerson(e) {
  e.preventDefault();

  const html = `
    <div class="log-item" data-person-id="new-person">
      <div style="flex: 1; display: flex; gap: 8px;">
        <input type="text" placeholder="Name" class="form-control person-name" style="flex: 1;">
        <input type="number" placeholder="Hours" class="form-control person-hours" style="width: 100px;" step="0.5">
        <input type="text" placeholder="Role (optional)" class="form-control person-role" style="flex: 1;">
      </div>
      <div class="log-item-actions">
        <button type="button" class="btn primary sm" onclick="savePerson(this)">Save</button>
        <button type="button" class="btn ghost sm" onclick="this.parentElement.parentElement.remove()">Cancel</button>
      </div>
    </div>
  `;

  const peopleList = document.getElementById('people-list');
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  peopleList.appendChild(tempDiv.firstElementChild);
  tempDiv.firstElementChild.querySelector('.person-name').focus();
}

/**
 * Handle add tool
 */
function handleAddTool(e) {
  e.preventDefault();

  const html = `
    <div class="log-item" data-tool-id="new-tool">
      <div style="flex: 1; display: flex; gap: 8px;">
        <input type="text" placeholder="Tool name" class="form-control tool-name" style="flex: 1;">
        <input type="number" placeholder="Hours" class="form-control tool-hours" style="width: 100px;" step="0.5">
        <label style="display: flex; align-items: center; gap: 4px; white-space: nowrap;">
          <input type="checkbox" class="tool-stood-down" style="width: auto;">
          Stood down
        </label>
      </div>
      <div class="log-item-actions">
        <button type="button" class="btn primary sm" onclick="saveTool(this)">Save</button>
        <button type="button" class="btn ghost sm" onclick="this.parentElement.parentElement.remove()">Cancel</button>
      </div>
    </div>
  `;

  const toolsList = document.getElementById('tools-list');
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  toolsList.appendChild(tempDiv.firstElementChild);
  tempDiv.firstElementChild.querySelector('.tool-name').focus();
}

/**
 * Handle add delay
 */
function handleAddDelay(e) {
  e.preventDefault();

  const html = `
    <div class="log-item" data-delay-id="new-delay">
      <div style="flex: 1; display: flex; flex-direction: column; gap: 8px;">
        <input type="text" placeholder="Delay description" class="form-control delay-desc" style="flex: 1;">
        <div style="display: flex; gap: 8px;">
          <input type="number" placeholder="Hours" class="form-control delay-hours" style="width: 100px;" step="0.5">
          <label style="display: flex; align-items: center; gap: 4px;">
            <input type="checkbox" class="delay-claimable" style="width: auto;">
            Claimable
          </label>
        </div>
      </div>
      <div class="log-item-actions">
        <button type="button" class="btn primary sm" onclick="saveDelay(this)">Save</button>
        <button type="button" class="btn ghost sm" onclick="this.parentElement.parentElement.remove()">Cancel</button>
      </div>
    </div>
  `;

  const delaysList = document.getElementById('delays-list');
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  delaysList.appendChild(tempDiv.firstElementChild);
  tempDiv.firstElementChild.querySelector('.delay-desc').focus();
}

/**
 * Handle add activity
 */
function handleAddActivity(e) {
  e.preventDefault();
  // Activities are handled in the main textarea
  app.showToast('Add activities in the Daily Activities section', 'info');
}

/**
 * Save person
 */
async function savePerson(button) {
  const item = button.closest('.log-item');
  const name = item.querySelector('.person-name')?.value.trim();
  const hours = item.querySelector('.person-hours')?.value;
  const role = item.querySelector('.person-role')?.value.trim();

  if (!name || !hours) {
    app.showToast('Please enter name and hours', 'error');
    return;
  }

  try {
    if (item.dataset.personId === 'new-person') {
      const person = await addPersonToDailyLog(app.logId, {
        person_name: name,
        hours: Number(hours),
        role: role
      });
      item.dataset.personId = person.id;
      item.innerHTML = `
        <div class="log-item-content">
          <div class="log-item-title">${escapeHtml(name)}</div>
          <div class="log-item-subtitle">${hours} hours ${role ? '• ' + role : ''}</div>
        </div>
        <div class="log-item-actions">
          <button type="button" data-action="delete" data-type="person" data-id="${person.id}" class="btn ghost sm">✕</button>
        </div>
      `;
    }
    app.showToast('Person added', 'success');
  } catch (error) {
    app.showToast('Failed to save person', 'error');
  }
}

/**
 * Save tool
 */
async function saveTool(button) {
  const item = button.closest('.log-item');
  const name = item.querySelector('.tool-name')?.value.trim();
  const hours = item.querySelector('.tool-hours')?.value;
  const stoodDown = item.querySelector('.tool-stood-down')?.checked;

  if (!name || !hours) {
    app.showToast('Please enter tool name and hours', 'error');
    return;
  }

  try {
    if (item.dataset.toolId === 'new-tool') {
      const tool = await addToolToDailyLog(app.logId, {
        tool_name: name,
        hours: Number(hours),
        stood_down: stoodDown
      });
      item.dataset.toolId = tool.id;
      item.innerHTML = `
        <div class="log-item-content">
          <div class="log-item-title">${escapeHtml(name)}</div>
          <div class="log-item-subtitle">${hours} hours ${stoodDown ? '• STOOD DOWN' : ''}</div>
        </div>
        <div class="log-item-actions">
          <button type="button" data-action="delete" data-type="tool" data-id="${tool.id}" class="btn ghost sm">✕</button>
        </div>
      `;
    }
    app.showToast('Tool added', 'success');
  } catch (error) {
    app.showToast('Failed to save tool', 'error');
  }
}

/**
 * Save delay
 */
async function saveDelay(button) {
  const item = button.closest('.log-item');
  const desc = item.querySelector('.delay-desc')?.value.trim();
  const hours = item.querySelector('.delay-hours')?.value;
  const claimable = item.querySelector('.delay-claimable')?.checked;

  if (!desc || !hours) {
    app.showToast('Please enter delay description and hours', 'error');
    return;
  }

  try {
    if (item.dataset.delayId === 'new-delay') {
      const delay = await addDelayToDailyLog(app.logId, {
        description: desc,
        hours: Number(hours),
        claimable: claimable
      });
      item.dataset.delayId = delay.id;
      item.innerHTML = `
        <div class="log-item-content">
          <div class="log-item-title">${escapeHtml(desc)}</div>
          <div class="log-item-subtitle">${hours} hours ${claimable ? '• CLAIMABLE' : ''}</div>
        </div>
        <div class="log-item-actions">
          <button type="button" data-action="delete" data-type="delay" data-id="${delay.id}" class="btn ghost sm">✕</button>
        </div>
      `;
    }
    app.showToast('Delay added', 'success');
  } catch (error) {
    app.showToast('Failed to save delay', 'error');
  }
}

/**
 * Handle delete item
 */
async function handleDeleteItem(type, id) {
  if (!confirm('Are you sure?')) return;

  try {
    switch (type) {
      case 'person':
        await deletePersonFromDailyLog(id);
        break;
      case 'tool':
        await deleteToolFromDailyLog(id);
        break;
      case 'delay':
        await deleteDelayFromDailyLog(id);
        break;
      case 'photo':
        await deletePhotoFromDailyLog(id);
        break;
    }
    document.querySelector(`[data-${type}-id="${id}"]`)?.remove();
    app.showToast('Deleted', 'success');
  } catch (error) {
    app.showToast('Failed to delete', 'error');
  }
}

/**
 * Export functions
 */
window.renderDailyLog = renderDailyLog;
window.handleAddPerson = handleAddPerson;
window.handleAddTool = handleAddTool;
window.handleAddDelay = handleAddDelay;
window.handleAddActivity = handleAddActivity;
window.handleDeleteItem = handleDeleteItem;
window.savePerson = savePerson;
window.saveTool = saveTool;
window.saveDelay = saveDelay;
