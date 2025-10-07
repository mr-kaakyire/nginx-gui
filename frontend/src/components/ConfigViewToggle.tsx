import { Code, Settings, Network } from 'lucide-react';

interface ConfigViewToggleProps {
  view: 'structured' | 'raw' | 'graph';
  onChange: (view: 'structured' | 'raw' | 'graph') => void;
  disabled?: boolean;
}

export default function ConfigViewToggle({
  view,
  onChange,
  disabled = false
}: ConfigViewToggleProps) {
  return (
    <div className="config-view-toggle flex items-center bg-gray-800 rounded-lg p-1 border border-gray-700">
      <button
        onClick={() => onChange('structured')}
        disabled={disabled}
        className={`
          structured-view-button flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
          ${view === 'structured'
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
            : 'text-gray-300 hover:text-white hover:bg-gray-700'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <Settings className="structured-icon w-4 h-4" />
        <span className="button-text">Structured Form</span>
      </button>
      
      <button
        onClick={() => onChange('raw')}
        disabled={disabled}
        className={`
          raw-view-button flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
          ${view === 'raw'
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
            : 'text-gray-300 hover:text-white hover:bg-gray-700'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <Code className="raw-icon w-4 h-4" />
        <span className="button-text">Raw Editor</span>
      </button>
      
      <button
        onClick={() => onChange('graph')}
        disabled={disabled}
        className={`
          graph-view-button flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
          ${view === 'graph'
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
            : 'text-gray-300 hover:text-white hover:bg-gray-700'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <Network className="graph-icon w-4 h-4" />
        <span className="button-text">Graph View</span>
      </button>
    </div>
  );
}