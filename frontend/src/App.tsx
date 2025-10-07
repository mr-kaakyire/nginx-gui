import { useState, useEffect } from 'react';
import { Server, Shield, Zap, FileText, Archive, Info, Save, Play } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CodeEditor from './components/CodeEditor';
import StructuredConfigForm from './components/StructuredConfigForm';
import ConfigViewToggle from './components/ConfigViewToggle';
import GraphView from './components/GraphView';
import BackupManager from './components/BackupManager';
import SystemInfo from './components/SystemInfo';

import { 
  getConfig,
  updateConfig,
  testConfig,
  getBackups,
  restoreBackup,
  getInfo
} from './services/api';
import { 
  ConfigResponse, 
  TestResponse, 
  BackupsResponse, 
  InfoResponse, 
  EditorState, 
  TestResult, 
  BackupItem 
} from './types';

function App() {
  // Main state
  const [editorState, setEditorState] = useState<EditorState>({
    content: '',
    isModified: false,
    isLoading: true
  });
  
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [systemInfo, setSystemInfo] = useState<InfoResponse | null>(null);
  
  // Loading states
  const [isLoadingBackups, setIsLoadingBackups] = useState(false);
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // UI state
  const [activeTab, setActiveTab] = useState<'editor' | 'backups' | 'info'>('editor');
  const [configView, setConfigView] = useState<'structured' | 'raw' | 'graph'>('structured');
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Load initial configuration
  useEffect(() => {
    loadConfig();
    loadBackups();
    loadSystemInfo();
  }, []);

  const loadConfig = async () => {
    try {
      setEditorState(prev => ({ ...prev, isLoading: true }));
      const response: ConfigResponse = await getConfig();
      setEditorState({
        content: response.content,
        isModified: false,
        isLoading: false
      });
    } catch (error) {
      console.error('Failed to load config:', error);
      setEditorState(prev => ({ 
        ...prev, 
        isLoading: false,
        content: '# Failed to load nginx configuration\n# Please check if the file exists and you have proper permissions'
      }));
    }
  };

  const loadBackups = async () => {
    try {
      setIsLoadingBackups(true);
      const response: BackupsResponse = await getBackups();
      const backupItems: BackupItem[] = response.backups.map(name => {
        // Extract timestamp from backup name (format: nginx.conf.{timestamp}.bak)
        const match = name.match(/nginx\.conf\.(\d+)\.bak/);
        const timestamp = match ? parseInt(match[1]) : Date.now();
        return {
          name,
          timestamp,
          readableDate: new Date(timestamp).toLocaleString()
        };
      }).sort((a, b) => b.timestamp - a.timestamp); // Sort by newest first
      
      setBackups(backupItems);
    } catch (error) {
      console.error('Failed to load backups:', error);
      setBackups([]);
    } finally {
      setIsLoadingBackups(false);
    }
  };

  const loadSystemInfo = async () => {
    try {
      setIsLoadingInfo(true);
      const response: InfoResponse = await getInfo();
      setSystemInfo(response);
    } catch (error) {
      console.error('Failed to load system info:', error);
      setSystemInfo(null);
    } finally {
      setIsLoadingInfo(false);
    }
  };

  const handleContentChange = (content: string) => {
    setEditorState(prev => ({
      ...prev,
      content,
      isModified: prev.content !== content
    }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setEditorState(prev => ({ ...prev, isLoading: true }));
      await updateConfig(editorState.content);
      
      setEditorState(prev => ({
        ...prev,
        isModified: false,
        isLoading: false,
        lastSaved: new Date()
      }));
      
      // Show success message
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
      
      // Refresh backups and system info
      loadBackups();
      loadSystemInfo();
      
    } catch (error) {
      console.error('Failed to save config:', error);
      setEditorState(prev => ({ ...prev, isLoading: false }));
      // You might want to show an error message here
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    try {
      setIsTesting(true);
      const response: TestResponse = await testConfig(editorState.content);
      setTestResult({
        isValid: response.ok,
        message: response.detail,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Failed to test config:', error);
      setTestResult({
        isValid: false,
        message: 'Failed to test configuration: ' + (error as Error).message,
        timestamp: new Date()
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleRestore = async (backupName: string) => {
    try {
      setIsRestoring(true);
      await restoreBackup(backupName);
      
      // Reload the configuration after restore
      await loadConfig();
      loadSystemInfo();
      
      // Show success message
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
      
    } catch (error) {
      console.error('Failed to restore backup:', error);
      // You might want to show an error message here
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="app-container h-screen bg-black text-white flex flex-col lg:flex-row overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="sidebar-navigation w-full lg:w-64 bg-gray-900/50 border-b lg:border-b-0 lg:border-r border-gray-800 flex flex-col lg:h-screen flex-shrink-0">
        {/* Header */}
        <div className="sidebar-header p-6 border-b border-gray-800">
          <div className="header-content flex items-center space-x-3">
            <div className="header-icon p-2 bg-blue-600 rounded-lg">
              <Server className="h-5 w-5 text-white" />
            </div>
            <div className="header-text">
              <h1 className="text-lg font-semibold text-white">Settings</h1>
              <p className="text-sm text-gray-400">Nginx Configuration</p>
            </div>
          </div>
        </div>

       

        {/* Navigation Menu */}
        <nav className="sidebar-nav flex-1 p-4 space-y-2 lg:space-y-2">
          <div className="mobile-nav lg:hidden flex flex-row space-x-2 space-y-0 overflow-x-auto pb-2">
            <button
              onClick={() => setActiveTab('editor')}
              className={`mobile-nav-button flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap ${
                activeTab === 'editor' 
                  ? 'bg-gray-800 text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>Editor</span>
            </button>
            
            <button
              onClick={() => setActiveTab('backups')}
              className={`mobile-nav-button flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap ${
                activeTab === 'backups' 
                  ? 'bg-gray-800 text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
              }`}
            >
              <Archive className="h-4 w-4" />
              <span>Backups</span>
            </button>
            
            <button
              onClick={() => setActiveTab('info')}
              className={`mobile-nav-button flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap ${
                activeTab === 'info' 
                  ? 'bg-gray-800 text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
              }`}
            >
              <Info className="h-4 w-4" />
              <span>System Info</span>
            </button>
          </div>
          
          <div className="desktop-nav hidden lg:block space-y-2">
          <button
            onClick={() => setActiveTab('editor')}
            className={`desktop-nav-button w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors ${
              activeTab === 'editor' 
                ? 'bg-gray-800 text-white' 
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Configuration Editor</span>
          </button>
          
          <button
            onClick={() => setActiveTab('backups')}
            className={`desktop-nav-button w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors ${
              activeTab === 'backups' 
                ? 'bg-gray-800 text-white' 
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            <Archive className="h-4 w-4" />
            <span>Backup Manager</span>
          </button>
          
          <button
            onClick={() => setActiveTab('info')}
            className={`desktop-nav-button w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors ${
              activeTab === 'info' 
                ? 'bg-gray-800 text-white' 
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            <Info className="h-4 w-4" />
            <span>System Information</span>
          </button>
          

          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="main-content-area flex-1 flex flex-col overflow-hidden">
        {/* Top Bar with Success Message */}
        {showSuccessMessage && (
          <div className="success-message-bar bg-green-900/20 border-b border-green-800/30 px-6 py-3">
            <div className="success-message-content flex items-center space-x-3">
              <div className="success-indicator h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="success-text text-green-400 text-sm font-medium">Configuration saved successfully!</span>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="main-content flex-1 p-4 lg:p-8 overflow-y-auto">
          {activeTab === 'editor' && (
            <div className="editor-tab-content space-y-6">
              {/* Page Header with Action Buttons */}
              <div className="page-header flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                <div className="header-info">
                  <h2 className="page-title text-xl lg:text-2xl font-semibold text-white mb-2">Configuration Editor</h2>
                  <p className="page-description text-gray-400 text-sm lg:text-base">
                    {configView === 'structured' 
                      ? 'Configure nginx using a structured form interface'
                      : configView === 'raw'
                      ? 'Edit nginx configuration directly in raw format'
                      : 'Visualize nginx configuration structure as an interactive graph'
                    }
                  </p>
                </div>
                
               
              </div>

              {/* View Toggle Card */}
              <div className="view-toggle-card bg-gray-900/5 rounded-lg py-2 lg:py-2">
                <div className="toggle-card-content flex flex-col lg:flex-row lg:flex-row-reverse lg:justify-between lg:items-center space-y-4 lg:space-y-0">
                  {/* Action Buttons - Only Save Button */}
                <div className="action-buttons flex items-center space-x-3 self-start lg:self-auto">
                  <button
                    onClick={handleSave}
                    disabled={!editorState.isModified || isSaving || editorState.isLoading}
                    className="save-button flex items-center justify-center w-12 h-12 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                    title="Save & Apply Configuration"
                  >
                    {isSaving ? (
                      <div className="loading-spinner animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                      <Save className="h-5 w-5 text-white" />
                    )}
                  </button>
                </div>
                  <ConfigViewToggle
                    view={configView}
                    onChange={setConfigView}
                    disabled={editorState.isLoading || isSaving}
                  />
                </div>
              </div>

              {/* Configuration Content */}
              <div className="configuration-content bg-gray-900/50 border border-gray-800 rounded-lg overflow-hidden">
                {configView === 'structured' ? (
                  <div className="structured-form-container p-6">
                    <StructuredConfigForm
                      config={editorState.content}
                      onChange={handleContentChange}
                      disabled={editorState.isLoading || isSaving}
                    />
                  </div>
                ) : configView === 'raw' ? (
                  <div className="raw-editor-container p-6">
                    {/* Test Button - Only visible in raw editor */}
                    <div className="raw-editor-header flex justify-between items-center mb-4">
                      <h3 className="text-lg font-medium text-white">Raw Configuration Editor</h3>
                      <button
                        onClick={handleTest}
                        disabled={isTesting || editorState.isLoading}
                        className="test-button flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors text-sm font-medium text-white"
                        title="Test Configuration"
                      >
                        {isTesting ? (
                          <>
                            <div className="loading-spinner animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Testing...
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 text-white mr-2" />
                            Test Config
                          </>
                        )}
                      </button>
                    </div>
                    <div className="code-editor-wrapper bg-black border border-gray-700 rounded-lg overflow-hidden">
                      <CodeEditor
                        editorState={editorState}
                        testResult={testResult || undefined}
                        isTesting={isTesting}
                        isSaving={isSaving}
                        onContentChange={handleContentChange}
                        onSave={handleSave}
                        onTest={handleTest}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="graph-view-container h-[600px]">
                    <GraphView
                      config={editorState.content}
                      disabled={editorState.isLoading || isSaving}
                    />
                  </div>
                )}
              </div>

            
            </div>
          )}

          {activeTab === 'backups' && (
            <div className="backups-tab-content space-y-6">
              <div className="backups-header">
                <h2 className="page-title text-2xl font-semibold text-white mb-2">Backup Manager</h2>
                <p className="page-description text-gray-400">Manage and restore nginx configuration backups</p>
              </div>
              <BackupManager
                backups={backups}
                onRestore={handleRestore}
                onRefresh={loadBackups}
                isLoading={isLoadingBackups}
                isRestoring={isRestoring}
              />
            </div>
          )}

          {activeTab === 'info' && (
            <div className="info-tab-content space-y-6">
              <div className="info-header">
                <h2 className="page-title text-2xl font-semibold text-white mb-2">System Information</h2>
                <p className="page-description text-gray-400">View nginx and system status information</p>
              </div>
              <SystemInfo
                info={systemInfo}
                onRefresh={loadSystemInfo}
                isLoading={isLoadingInfo}
              />
            </div>
          )}


        </div>
      </main>
    </div>
  );
}

export default App;