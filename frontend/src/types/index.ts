// Backend API response types
export interface ConfigResponse {
  content: string;
}

export interface TestResponse {
  ok: boolean;
  detail: string;
}

export interface BackupsResponse {
  backups: string[];
}

export interface InfoResponse {
  config_file: string;
  config_exists: boolean;
  backup_dir: string;
  backup_count: number;
  file_size?: number;
  last_modified?: number;
  last_modified_readable?: string;
}

export interface UpdateResponse {
  ok: boolean;
}

// UI state types
export interface EditorState {
  content: string;
  isModified: boolean;
  isLoading: boolean;
  lastSaved?: Date;
}

export interface TestResult {
  isValid: boolean;
  message: string;
  timestamp: Date;
}

export interface BackupItem {
  name: string;
  timestamp: number;
  readableDate: string;
}