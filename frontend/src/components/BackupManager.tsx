import { useState } from 'react';
import { RotateCcw, Clock, Download, AlertTriangle } from 'lucide-react';
import { BackupItem } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface BackupManagerProps {
  backups: BackupItem[];
  onRestore: (backupName: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
  isRestoring: boolean;
}

export default function BackupManager({
  backups,
  onRestore,
  onRefresh,
  isLoading,
  isRestoring
}: BackupManagerProps) {
  const [selectedBackup, setSelectedBackup] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleRestore = (backupName: string) => {
    setSelectedBackup(backupName);
    setShowConfirmDialog(true);
  };

  const confirmRestore = () => {
    if (selectedBackup) {
      onRestore(selectedBackup);
      setShowConfirmDialog(false);
      setSelectedBackup(null);
    }
  };

  const cancelRestore = () => {
    setShowConfirmDialog(false);
    setSelectedBackup(null);
  };

  const formatBackupName = (name: string): { date: string; time: string } => {
    // Extract timestamp from backup name (format: nginx.conf.{timestamp}.bak)
    const match = name.match(/nginx\.conf\.(\d+)\.bak/);
    if (match) {
      const timestamp = parseInt(match[1]);
      const date = new Date(timestamp);
      return {
        date: date.toLocaleDateString(),
        time: date.toLocaleTimeString()
      };
    }
    return { date: 'Unknown', time: 'Unknown' };
  };

  return (
    <div className="backup-manager space-y-6">
      {/* Header Section */}
      <div className="backup-header bg-gray-900/50 border border-gray-800 rounded-lg p-6">
        <div className="header-content flex justify-between items-center">
          <div className="header-info flex items-center space-x-3">
            <div className="header-icon p-2 bg-purple-600 rounded-lg">
              <Clock className="clock-icon h-5 w-5 text-white" />
            </div>
            <div className="header-text">
              <h3 className="header-title text-lg font-medium text-white">Configuration Backups</h3>
              <p className="header-description text-sm text-gray-400">Manage your nginx configuration backups and restore points</p>
            </div>
          </div>
          <Button
            onClick={onRefresh}
            disabled={isLoading}
            className="refresh-button flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isLoading ? (
              <div className="loading-spinner h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <RotateCcw className="refresh-icon h-4 w-4" />
            )}
            <span className="button-text">Refresh</span>
          </Button>
        </div>
      </div>

      {/* Content Section */}
      <div className="backup-content space-y-4">
        {isLoading ? (
          <div className="loading-state bg-gray-900/50 border border-gray-800 rounded-lg p-12 text-center">
            <div className="loading-content space-y-4">
              <div className="loading-spinner-large mx-auto w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="loading-text text-gray-400 font-medium">Loading backups...</p>
            </div>
          </div>
        ) : backups.length === 0 ? (
          <div className="empty-state bg-gray-900/50 border border-gray-800 rounded-lg p-12 text-center">
            <div className="empty-content space-y-4">
              <div className="empty-icon mx-auto w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center">
                <Clock className="clock-icon h-6 w-6 text-gray-400" />
              </div>
              <div className="empty-text">
                <p className="empty-title text-white font-medium text-lg">No backups available</p>
                <p className="empty-description text-gray-400 mt-2">
                  Backups are created automatically when you save configuration changes
                </p>
              </div>
            </div>
          </div>
        ) : (
          backups.map((backup) => {
            const { date, time } = formatBackupName(backup.name);
            return (
              <div key={backup.name} className="backup-item bg-gray-900/50 border border-gray-800 rounded-lg p-6 hover:bg-gray-900/70 transition-colors">
                <div className="backup-item-content flex items-center justify-between">
                  <div className="backup-info flex-1">
                    <div className="backup-details flex items-center space-x-3">
                      <div className="backup-icon p-2 bg-gray-800 rounded-lg">
                        <Download className="download-icon h-4 w-4 text-gray-400" />
                      </div>
                      <div className="backup-metadata">
                        <h3 className="backup-name text-white font-medium">
                          {backup.name}
                        </h3>
                        <div className="backup-timestamp text-gray-400 text-sm">
                          Created on <span className="date-text text-blue-400">{date}</span> at <span className="time-text text-blue-400">{time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleRestore(backup.name)}
                    disabled={isRestoring}
                    className="restore-button flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
                    size="sm"
                  >
                    {isRestoring ? (
                      <div className="restore-spinner animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    ) : (
                      <RotateCcw className="restore-icon h-4 w-4" />
                    )}
                    <span className="button-text">Restore</span>
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="confirmation-overlay fixed inset-0 bg-black/60 backdrop-blur-sm overflow-y-auto h-full w-full z-50">
          <div className="dialog-container relative top-20 mx-auto p-5 max-w-md">
            <div className="dialog-wrapper relative group">
              <div className="dialog-glow absolute inset-0 bg-gradient-to-r from-amber-600/20 to-orange-600/20 rounded-3xl blur-2xl"></div>
              <div className="dialog-content relative bg-gray-900/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-800/60 p-8">
                <div className="dialog-background absolute inset-0 bg-gradient-to-br from-gray-900/80 to-gray-800/80 rounded-3xl"></div>
                <div className="dialog-inner relative space-y-6">
                  <div className="dialog-header flex items-center space-x-3">
                    <div className="warning-icon p-2 bg-amber-600/20 rounded-lg">
                      <AlertTriangle className="alert-icon h-6 w-6 text-amber-400" />
                    </div>
                    <h3 className="dialog-title text-xl font-bold text-white">
                      Confirm Restore
                    </h3>
                  </div>
                  <div className="dialog-body space-y-4">
                    <p className="dialog-message text-gray-300 leading-relaxed">
                      Are you sure you want to restore from this backup? This will replace the current 
                      nginx configuration and reload the server.
                    </p>
                    <div className="backup-info bg-gray-800/50 rounded-2xl p-4 border border-gray-700">
                      <p className="backup-filename text-white font-bold">
                        {selectedBackup}
                      </p>
                      {selectedBackup && (
                        <p className="backup-details text-gray-400 font-medium mt-1">
                          {formatBackupName(selectedBackup).date} at {formatBackupName(selectedBackup).time}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="dialog-actions flex justify-end space-x-4">
                    <Button
                      onClick={cancelRestore}
                      variant="outline"
                      className="cancel-button bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white px-6"
                    >
                      <span className="button-text font-medium">Cancel</span>
                    </Button>
                    <Button
                      onClick={confirmRestore}
                      disabled={isRestoring}
                      className="confirm-button bg-green-600 hover:bg-green-700 text-white px-6"
                    >
                      {isRestoring ? (
                        <div className="restoring-state flex items-center">
                          <div className="restoring-spinner animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                          <span className="button-text font-medium">Restoring...</span>
                        </div>
                      ) : (
                        <span className="button-text font-medium">Restore</span>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}