import { useState, useEffect } from 'react';
import { Server, FileText, FolderOpen, RotateCcw, CheckCircle, XCircle } from 'lucide-react';
import { InfoResponse } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface SystemInfoProps {
  info: InfoResponse | null;
  onRefresh: () => void;
  isLoading: boolean;
}

export default function SystemInfo({ info, onRefresh, isLoading }: SystemInfoProps) {
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    let interval: number;
    if (autoRefresh) {
      interval = window.setInterval(onRefresh, 30000); // Refresh every 30 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, onRefresh]);

  const formatBytes = (bytes: number): string => {
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (timestamp: number): string => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  return (
    <div className="system-info space-y-6">
      {/* Header Section */}
      <div className="system-header bg-gray-900/50 border border-gray-800 rounded-lg p-6">
        <div className="header-content flex justify-between items-center">
          <div className="header-info flex items-center space-x-4">
            <div className="header-icon p-3 bg-blue-600 rounded-lg">
              <Server className="server-icon h-6 w-6 text-white" />
            </div>
            <div className="header-text">
              <h2 className="header-title text-xl font-medium text-white">
                System Information
              </h2>
              <p className="header-description text-gray-400 mt-1">
                Monitor your nginx server status and system resources in real-time
              </p>
            </div>
          </div>
          <div className="header-controls flex items-center space-x-3">
            <label className="auto-refresh-toggle flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="toggle-input sr-only"
              />
              <div className={`toggle-switch w-12 h-6 rounded-full transition-colors duration-200 ${
                autoRefresh ? 'bg-green-600' : 'bg-gray-600'
              }`}>
                <div className={`toggle-slider w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 mt-0.5 ${
                  autoRefresh ? 'translate-x-6 ml-1' : 'translate-x-0 ml-0.5'
                }`}></div>
              </div>
              <span className="toggle-label ml-3 text-sm font-medium text-gray-300">Auto-refresh</span>
            </label>
            <Button
              onClick={onRefresh}
              disabled={isLoading}
              variant="outline"
              size="sm"
              className="refresh-button flex items-center gap-2 bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white"
            >
              {isLoading ? (
                <div className="refresh-spinner animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-transparent"></div>
              ) : (
                <RotateCcw className="refresh-icon h-4 w-4" />
              )}
              <span className="button-text">Refresh</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="system-content space-y-6">
        {isLoading && !info ? (
          <div className="loading-state bg-gray-900/50 border border-gray-800 rounded-lg p-12 text-center">
            <div className="loading-content space-y-4">
              <div className="loading-spinner mx-auto w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="loading-text text-gray-400 font-medium">Loading system information...</p>
            </div>
          </div>
        ) : info ? (
          <>
          <div className="info-grid grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Configuration File */}
            <div className="config-file-card bg-gray-900/50 border border-gray-800 rounded-lg p-6">
              <div className="config-file-content space-y-4">
                <div className="config-file-header flex items-center space-x-3">
                  <div className="config-file-icon p-2 bg-green-600 rounded-lg">
                    <FileText className="file-icon h-5 w-5 text-white" />
                  </div>
                  <h3 className="config-file-title text-lg font-medium text-white">
                    Configuration File
                  </h3>
                </div>
                <div className="config-file-details space-y-3">
                  <div className="config-path bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                    <div className="path-info flex justify-between items-start">
                      <span className="path-label text-gray-300 font-medium">Path:</span>
                      <span className="path-value text-blue-400 font-mono text-sm text-right max-w-64 break-all">
                        {info.config_file}
                      </span>
                    </div>
                  </div>
                  <div className="config-status bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                    <div className="status-info flex justify-between items-center">
                      <span className="status-label text-gray-300 font-medium">Status:</span>
                      <div className="status-value flex items-center space-x-2">
                        {info.config_exists ? (
                          <>
                            <CheckCircle className="status-icon h-5 w-5 text-green-400" />
                            <span className="status-text text-green-400 font-medium">Exists</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="status-icon h-5 w-5 text-red-400" />
                            <span className="status-text text-red-400 font-medium">Not Found</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  {info.file_size !== undefined && (
                    <div className="config-size bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                      <div className="size-info flex justify-between items-center">
                        <span className="size-label text-gray-300 font-medium">Size:</span>
                        <span className="size-value text-purple-400 font-mono font-medium">
                          {formatBytes(info.file_size)}
                        </span>
                      </div>
                    </div>
                  )}
                  {info.last_modified && (
                    <div className="config-modified bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                      <div className="modified-info flex justify-between items-start">
                        <span className="modified-label text-gray-300 font-medium">Last Modified:</span>
                        <div className="modified-value text-right">
                          <div className="modified-date text-orange-400 font-mono text-sm">
                            {formatDate(info.last_modified)}
                          </div>
                          {info.last_modified_readable && (
                            <div className="modified-readable text-gray-500 text-xs mt-1">
                              {info.last_modified_readable}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Backup Information */}
            <div className="backup-info-card bg-gray-900/50 border border-gray-800 rounded-lg p-6">
              <div className="backup-info-content space-y-4">
                <div className="backup-info-header flex items-center space-x-3">
                  <div className="backup-info-icon p-2 bg-blue-600 rounded-lg">
                    <FolderOpen className="folder-icon h-5 w-5 text-white" />
                  </div>
                  <h3 className="backup-info-title text-lg font-medium text-white">
                    Backup Information
                  </h3>
                </div>
                <div className="backup-info-details space-y-3">
                  <div className="backup-directory bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                    <div className="directory-info flex justify-between items-start">
                      <span className="directory-label text-gray-300 font-medium">Backup Directory:</span>
                      <span className="directory-value text-blue-400 font-mono text-sm text-right max-w-64 break-all">
                        {info.backup_dir}
                      </span>
                    </div>
                  </div>
                  <div className="backup-count bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                    <div className="count-info flex justify-between items-center">
                      <span className="count-label text-gray-300 font-medium">Available Backups:</span>
                      <span className="count-value text-green-400 font-mono font-bold text-lg">
                        {info.backup_count}
                      </span>
                    </div>
                  </div>
                    {info.backup_count > 0 && (
                      <div className="backup-notice bg-blue-900/30 border border-blue-700/50 rounded-lg p-4">
                        <div className="notice-content flex items-start space-x-3">
                          <div className="notice-icon p-1 bg-blue-500 rounded-full mt-0.5">
                            <CheckCircle className="check-icon h-4 w-4 text-white" />
                          </div>
                          <div className="notice-text">
                            <p className="notice-title text-blue-200 font-medium">
                              You have {info.backup_count} backup{info.backup_count !== 1 ? 's' : ''} available.
                            </p>
                            <p className="notice-description text-blue-300 text-sm mt-1">
                              Use the Backup Manager to restore previous configurations.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="error-state bg-gray-800 border border-gray-700 rounded-lg p-12 text-center">
            <div className="error-content space-y-4">
              <div className="error-icon p-4 bg-red-600 rounded-lg mx-auto w-fit">
                <Server className="server-error-icon h-12 w-12 text-white" />
              </div>
              <div className="error-text">
                <p className="error-title text-gray-200 font-bold text-lg">Unable to load configuration information</p>
                <p className="error-description text-gray-400 mt-2">There was an error retrieving the configuration data.</p>
              </div>
              <Button
                onClick={onRefresh}
                variant="outline"
                size="sm"
                className="retry-button mt-4 bg-gray-700 border-gray-600 text-gray-200 hover:bg-gray-600"
              >
                <RotateCcw className="retry-icon h-4 w-4 mr-2" />
                <span className="button-text">Try again</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}