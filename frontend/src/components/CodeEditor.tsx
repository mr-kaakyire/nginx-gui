import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { EditorState, TestResult } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

interface CodeEditorProps {
  editorState: EditorState;
  onContentChange: (content: string) => void;
  onSave: () => void;
  onTest: () => void;
  testResult?: TestResult;
  isTesting: boolean;
  isSaving: boolean;
}

export default function CodeEditor({
  editorState,
  onContentChange,
  onSave,
  onTest,
  testResult,
  isTesting,
  isSaving
}: CodeEditorProps) {
  const [lineNumbers, setLineNumbers] = useState<number[]>([]);

  useEffect(() => {
    const lines = editorState.content.split('\n').length;
    setLineNumbers(Array.from({ length: lines }, (_, i) => i + 1));
  }, [editorState.content]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 's') {
        e.preventDefault();
        onSave();
      } else if (e.key === 't') {
        e.preventDefault();
        onTest();
      }
    }
  };

  return (
    <Card className="code-editor-card bg-gray-900 border-gray-800 shadow-sm">
      {/* Header */}
      <CardHeader className="editor-header flex flex-row items-center justify-between space-y-0 pb-4 border-b border-gray-800">
        <div className="header-info flex items-center space-x-4">
          <CardTitle className="editor-title text-lg text-white">nginx.conf</CardTitle>
          {editorState.isModified && (
            <Badge variant="secondary" className="modified-badge bg-yellow-900/30 text-yellow-400 border border-yellow-700">
              Modified
            </Badge>
          )}
          {editorState.lastSaved && (
            <span className="last-saved-time text-sm text-gray-400">
              Last saved: {editorState.lastSaved.toLocaleTimeString()}
            </span>
          )}
        </div>
        

      </CardHeader>

      {/* Test Result */}
      {testResult && (
        <div className={`test-result-panel p-4 border-b border-gray-800 ${
          testResult.isValid ? 'bg-green-900/20 border-green-800/30' : 'bg-red-900/20 border-red-800/30'
        }`}>
          <div className="test-result-content flex items-start">
            {testResult.isValid ? (
              <CheckCircle className="test-result-icon h-5 w-5 text-green-400 mt-0.5 mr-3" />
            ) : (
              <AlertCircle className="test-result-icon h-5 w-5 text-red-400 mt-0.5 mr-3" />
            )}
            <div className="test-result-details flex-1">
              <h3 className={`test-result-title text-sm font-medium ${
                testResult.isValid ? 'text-green-400' : 'text-red-400'
              }`}>
                {testResult.isValid ? 'Configuration Valid' : 'Configuration Invalid'}
              </h3>
              <div className={`test-result-message mt-1 text-sm ${
                testResult.isValid ? 'text-green-300' : 'text-red-300'
              }`}>
                <pre className="test-result-output whitespace-pre-wrap font-mono text-xs">
                  {testResult.message}
                </pre>
              </div>
              <p className="test-result-timestamp mt-1 text-xs text-gray-400">
                Tested at {testResult.timestamp.toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Editor */}
      <CardContent className="editor-content p-0">
        <div className="editor-layout flex">
          {/* Line Numbers */}
          <div className="line-numbers flex-shrink-0 w-12 bg-gray-800 border-r border-gray-700 text-right text-sm text-gray-500 font-mono leading-6 py-4">
            {lineNumbers.map((num) => (
              <div key={num} className="line-number px-2">
                {num}
              </div>
            ))}
          </div>
          
          {/* Code Area */}
          <div className="code-area flex-1 relative">
            <textarea
              value={editorState.content}
              onChange={(e) => onContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="code-textarea w-full h-full p-4 font-mono text-sm leading-6 border-0 resize-none focus:outline-none focus:ring-0 bg-gray-900 text-white placeholder-gray-500"
              placeholder="Enter your nginx configuration here..."
              spellCheck={false}
              style={{
                minHeight: '400px',
                lineHeight: '1.5rem',
              }}
            />
            
            {editorState.isLoading && (
              <div className="loading-overlay absolute inset-0 bg-gray-900/75 flex items-center justify-center">
                <div className="loading-content flex items-center text-gray-400">
                  <div className="loading-spinner animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400 mr-3"></div>
                  <span className="loading-text">Loading configuration...</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="editor-footer px-4 py-2 bg-gray-800 border-t border-gray-700 text-xs text-gray-400 flex justify-between">
          <div className="editor-stats">
            Lines: {lineNumbers.length} | Characters: {editorState.content.length}
          </div>
          <div className="editor-shortcuts">
            Ctrl+S to save | Ctrl+T to test
          </div>
        </div>
      </CardContent>
    </Card>
  );
}