import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN || 'dev-token';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'x-admin-token': ADMIN_TOKEN,
  },
});

// Add request interceptor for debugging and auth
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Response Error:', error);
    
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to the backend server. Please ensure the server is running.');
    }
    
    if (error.response?.status === 401) {
      throw new Error('Unauthorized. Please check your admin token.');
    }
    
    if (error.response?.status === 400) {
      const detail = error.response.data?.detail;
      if (detail?.nginx_test_failed) {
        throw new Error(`Nginx configuration test failed: ${detail.nginx_test_failed}`);
      }
      throw new Error(error.response.data?.detail || 'Invalid configuration data');
    }
    
    if (error.response?.status === 404) {
      throw new Error(error.response.data?.detail || 'Resource not found');
    }
    
    if (error.response?.status === 500) {
      const detail = error.response.data?.detail;
      if (detail?.reload_failed) {
        throw new Error(`Nginx reload failed: ${detail.reload_failed}`);
      }
      throw new Error(detail || 'Server error occurred');
    }
    
    throw new Error(error.message || 'An unexpected error occurred');
  }
);

// Get current nginx configuration
export const getConfig = async (): Promise<{ content: string }> => {
  try {
    const response = await api.get('/config');
    return response.data;
  } catch (error) {
    console.error('Failed to get config:', error);
    throw error;
  }
};

// Update nginx configuration (saves and reloads)
export const updateConfig = async (content: string): Promise<{ ok: boolean }> => {
  try {
    const response = await api.post('/config', { content });
    return response.data;
  } catch (error) {
    console.error('Failed to update config:', error);
    throw error;
  }
};

// Test nginx configuration without applying
export const testConfig = async (content: string): Promise<{ ok: boolean; detail: string }> => {
  try {
    const response = await api.post('/test', { content });
    return response.data;
  } catch (error) {
    console.error('Failed to test config:', error);
    throw error;
  }
};

// Get list of backup files
export const getBackups = async (): Promise<{ backups: string[] }> => {
  try {
    const response = await api.get('/backups');
    return response.data;
  } catch (error) {
    console.error('Failed to get backups:', error);
    throw error;
  }
};

// Restore from backup
export const restoreBackup = async (backupName: string): Promise<{ ok: boolean }> => {
  try {
    const response = await api.post(`/backups/${backupName}/restore`);
    return response.data;
  } catch (error) {
    console.error('Failed to restore backup:', error);
    throw error;
  }
};

// Get nginx info
export const getInfo = async (): Promise<{
  config_file: string;
  config_exists: boolean;
  backup_dir: string;
  backup_count: number;
  file_size?: number;
  last_modified?: number;
  last_modified_readable?: string;
}> => {
  try {
    const response = await api.get('/info');
    return response.data;
  } catch (error) {
    console.error('Failed to get info:', error);
    throw error;
  }
};

export default api;