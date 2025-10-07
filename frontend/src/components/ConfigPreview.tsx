import React, { useState } from 'react';
import { Copy, Eye, EyeOff } from 'lucide-react';

interface ConfigPreviewProps {
  config: string;
  isLoading: boolean;
}

const ConfigPreview: React.FC<ConfigPreviewProps> = ({ config, isLoading }) => {
  const [showLineNumbers, setShowLineNumbers] = useState(true);

  const lines = config.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(config);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="config-preview-loading code-block min-h-[400px] flex items-center justify-center">
        <div className="loading-content text-center">
          <div className="loading-spinner animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="loading-text text-gray-400">Generating configuration...</p>
        </div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="config-preview-empty code-block min-h-[400px] flex items-center justify-center">
        <div className="empty-content text-center">
          <p className="empty-title text-gray-400 mb-2">No configuration generated yet</p>
          <p className="empty-description text-gray-500 text-sm">Fill out the form to see your Nginx config</p>
        </div>
      </div>
    );
  }

  return (
    <div className="config-preview space-y-4">
      {/* Controls */}
      <div className="preview-controls flex items-center justify-between">
        <div className="control-buttons flex items-center space-x-2">
          <button
            onClick={() => setShowLineNumbers(!showLineNumbers)}
            className="line-numbers-toggle flex items-center text-sm text-gray-600 hover:text-gray-900"
          >
            {showLineNumbers ? <EyeOff className="toggle-icon h-4 w-4 mr-1" /> : <Eye className="toggle-icon h-4 w-4 mr-1" />}
            <span className="toggle-text">{showLineNumbers ? 'Hide' : 'Show'} line numbers</span>
          </button>
        </div>
        
        <div className="preview-stats flex items-center space-x-2">
          <span className="line-count text-sm text-gray-500">
            {lines.length} lines
          </span>
        </div>
      </div>

      {/* Code Display */}
      <div className="code-display relative">
        <div className="code-container code-block overflow-x-auto">
          <div className="code-layout flex">
            {showLineNumbers && (
              <div className="line-numbers-column flex-shrink-0 pr-4 text-gray-500 text-right select-none">
                {lines.map((_, index) => (
                  <div key={index} className="line-number leading-6">
                    {index + 1}
                  </div>
                ))}
              </div>
            )}
            <div className="code-content flex-1">
              <pre className="code-text leading-6 whitespace-pre-wrap">
                <code className="config-code">{config}</code>
              </pre>
            </div>
          </div>
        </div>
        
        {/* Copy button overlay */}
        <button
          onClick={handleCopy}
          className="copy-button absolute top-2 right-2 p-2 bg-gray-800 hover:bg-gray-700 rounded text-gray-300 hover:text-white transition-colors"
          title="Copy to clipboard"
        >
          <Copy className="copy-icon h-4 w-4" />
        </button>
      </div>

      {/* Config Stats */}
      <div className="config-stats flex items-center justify-between text-sm text-gray-500 pt-2 border-t border-gray-200">
        <span className="stats-label">Generated Nginx configuration</span>
        <span className="character-count">{config.length} characters</span>
      </div>
    </div>
  );
};

export default ConfigPreview;