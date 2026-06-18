/* ===== KEYSTONE v2 - SUPABASE API ===== */

// Initialize Supabase
const SUPABASE_URL = 'https://etgozuluhcddtrqlcemp.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_HlVIoHIxT9HRjC96umRo-Q_Q3jGdMQm';

let supabaseClient = null;

/**
 * Initialize Supabase client
 */
function initSupabase() {
  if (!supabaseClient && window.supabase) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return supabaseClient;
}

/**
 * Get Supabase instance
 */
function getSupabase() {
  return initSupabase();
}

/**
 * Check if user is authenticated
 */
async function checkAuth() {
  const client = getSupabase();
  if (!client) throw new Error('Supabase not initialized');
  const { data: { user } } = await client.auth.getUser();
  return user;
}

/**
 * Sign up
 */
async function signUp(email, password, businessName) {
  const client = getSupabase();
  const { data, error } = await client.auth.signUp({
    email,
    password
  });

  if (error) throw error;

  // Create user profile
  if (data.user) {
    const { error: profileError } = await client
      .from('user_profiles')
      .insert({
        id: data.user.id,
        email: email,
        business_name: businessName
      });

    if (profileError) throw profileError;
  }

  return data;
}

/**
 * Sign in
 */
async function signIn(email, password) {
  const client = getSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password
  });

  if (error) throw error;
  return data;
}

/**
 * Sign out
 */
async function signOut() {
  const client = getSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

/**
 * Get user profile
 */
async function getUserProfile(userId) {
  const client = getSupabase();
  const { data, error } = await client
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

/**
 * Update user profile
 */
async function updateUserProfile(userId, updates) {
  const client = getSupabase();
  const { data, error } = await client
    .from('user_profiles')
    .update(updates)
    .eq('id', userId);

  if (error) throw error;
  return data;
}

/* ===== PROJECTS ===== */

/**
 * Get all projects for user
 */
async function getProjects(userId) {
  const client = getSupabase();
  const { data, error } = await client
    .from('projects')
    .select('*, project_details(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Get single project
 */
async function getProject(projectId) {
  const client = getSupabase();
  const { data, error } = await client
    .from('projects')
    .select('*, project_details(*)')
    .eq('id', projectId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Create project
 */
async function createProject(userId, projectData) {
  const client = getSupabase();
  const { data: project, error: projectError } = await client
    .from('projects')
    .insert({
      user_id: userId,
      name: projectData.name,
      status: projectData.status || 'draft',
      client_name: projectData.client_name,
      location: projectData.location,
      season: projectData.season
    })
    .select()
    .single();

  if (projectError) throw projectError;

  // Create project details
  if (projectData.details) {
    const { error: detailsError } = await client
      .from('project_details')
      .insert({
        project_id: project.id,
        scope_of_work: projectData.details.scope_of_work,
        contract_terms: projectData.details.contract_terms
      });

    if (detailsError) throw detailsError;
  }

  return project;
}

/**
 * Update project
 */
async function updateProject(projectId, updates) {
  const client = getSupabase();
  const { data, error } = await client
    .from('projects')
    .update(updates)
    .eq('id', projectId)
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Delete project
 */
async function deleteProject(projectId) {
  const client = getSupabase();
  const { error } = await client
    .from('projects')
    .delete()
    .eq('id', projectId);

  if (error) throw error;
}

/* ===== PROJECT DETAILS ===== */

/**
 * Update project details
 */
async function updateProjectDetails(projectId, details) {
  const client = getSupabase();
  const { data, error } = await client
    .from('project_details')
    .update(details)
    .eq('project_id', projectId)
    .select();

  if (error) throw error;
  return data?.[0];
}

/* ===== DAILY LOGS ===== */

/**
 * Get daily logs for project
 */
async function getDailyLogs(projectId) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_logs')
    .select(`
      *,
      daily_log_people(*),
      daily_log_tools(*),
      daily_log_delays(*),
      daily_log_activities(*),
      daily_log_photos(*)
    `)
    .eq('project_id', projectId)
    .order('log_date', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Get single daily log
 */
async function getDailyLog(logId) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_logs')
    .select(`
      *,
      daily_log_people(*),
      daily_log_tools(*),
      daily_log_delays(*),
      daily_log_activities(*),
      daily_log_photos(*)
    `)
    .eq('id', logId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Create daily log
 */
async function createDailyLog(projectId, logData) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_logs')
    .insert({
      project_id: projectId,
      log_date: logData.log_date,
      status: logData.status || 'draft',
      weather: logData.weather,
      summary: logData.summary
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update daily log
 */
async function updateDailyLog(logId, updates) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_logs')
    .update(updates)
    .eq('id', logId)
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Delete daily log
 */
async function deleteDailyLog(logId) {
  const client = getSupabase();
  const { error } = await client
    .from('daily_logs')
    .delete()
    .eq('id', logId);

  if (error) throw error;
}

/* ===== DAILY LOG PEOPLE ===== */

/**
 * Add person to daily log
 */
async function addPersonToDailyLog(logId, person) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_log_people')
    .insert({
      daily_log_id: logId,
      person_name: person.person_name,
      hours: person.hours,
      role: person.role
    })
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Update person in daily log
 */
async function updatePersonInDailyLog(entryId, updates) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_log_people')
    .update(updates)
    .eq('id', entryId)
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Delete person from daily log
 */
async function deletePersonFromDailyLog(entryId) {
  const client = getSupabase();
  const { error } = await client
    .from('daily_log_people')
    .delete()
    .eq('id', entryId);

  if (error) throw error;
}

/* ===== DAILY LOG TOOLS ===== */

/**
 * Add tool to daily log
 */
async function addToolToDailyLog(logId, tool) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_log_tools')
    .insert({
      daily_log_id: logId,
      tool_name: tool.tool_name,
      hours: tool.hours,
      stood_down: tool.stood_down || false
    })
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Update tool in daily log
 */
async function updateToolInDailyLog(entryId, updates) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_log_tools')
    .update(updates)
    .eq('id', entryId)
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Delete tool from daily log
 */
async function deleteToolFromDailyLog(entryId) {
  const client = getSupabase();
  const { error } = await client
    .from('daily_log_tools')
    .delete()
    .eq('id', entryId);

  if (error) throw error;
}

/* ===== DAILY LOG DELAYS ===== */

/**
 * Add delay to daily log
 */
async function addDelayToDailyLog(logId, delay) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_log_delays')
    .insert({
      daily_log_id: logId,
      hours: delay.hours,
      description: delay.description,
      claimable: delay.claimable || false
    })
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Update delay in daily log
 */
async function updateDelayInDailyLog(entryId, updates) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_log_delays')
    .update(updates)
    .eq('id', entryId)
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Delete delay from daily log
 */
async function deleteDelayFromDailyLog(entryId) {
  const client = getSupabase();
  const { error } = await client
    .from('daily_log_delays')
    .delete()
    .eq('id', entryId);

  if (error) throw error;
}

/* ===== DAILY LOG ACTIVITIES ===== */

/**
 * Add activity to daily log
 */
async function addActivityToDailyLog(logId, activity) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_log_activities')
    .insert({
      daily_log_id: logId,
      description: activity.description
    })
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Update activity in daily log
 */
async function updateActivityInDailyLog(entryId, updates) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_log_activities')
    .update(updates)
    .eq('id', entryId)
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Delete activity from daily log
 */
async function deleteActivityFromDailyLog(entryId) {
  const client = getSupabase();
  const { error } = await client
    .from('daily_log_activities')
    .delete()
    .eq('id', entryId);

  if (error) throw error;
}

/* ===== DAILY LOG PHOTOS ===== */

/**
 * Add photo to daily log
 */
async function addPhotoToDailyLog(logId, filePath) {
  const client = getSupabase();
  const { data, error } = await client
    .from('daily_log_photos')
    .insert({
      daily_log_id: logId,
      file_path: filePath
    })
    .select();

  if (error) throw error;
  return data?.[0];
}

/**
 * Delete photo from daily log
 */
async function deletePhotoFromDailyLog(photoId) {
  const client = getSupabase();
  const { error } = await client
    .from('daily_log_photos')
    .delete()
    .eq('id', photoId);

  if (error) throw error;
}

/**
 * Upload file to Supabase Storage
 */
async function uploadFile(bucket, path, file) {
  const client = getSupabase();
  const { data, error } = await client.storage
    .from(bucket)
    .upload(path, file);

  if (error) throw error;
  return data;
}

/**
 * Get file URL
 */
function getFileUrl(bucket, path) {
  const client = getSupabase();
  const { data } = client.storage
    .from(bucket)
    .getPublicUrl(path);

  return data?.publicUrl;
}
