import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, BookOpen } from 'lucide-react';
import { nginxValidator, ValidationResult } from '../utils/nginxValidation';
import Tooltip from './Tooltip';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Checkbox } from './ui/checkbox';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface DirectiveInputProps {
  name: string;
  value: string;
  context: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

// Directive type configurations
const directiveConfigs = {
  // Toggle switches (binary on/off)
  toggles: {
    sendfile: { options: ['on', 'off'] },
    tcp_nopush: { options: ['on', 'off'] },
    tcp_nodelay: { options: ['on', 'off'] },
    gzip: { options: ['on', 'off'] },
    gzip_vary: { options: ['on', 'off'] },
    autoindex: { options: ['on', 'off'] },
    server_tokens: { options: ['on', 'off'] }
  },
  
  // Radio buttons (single selection)
  radios: {
    // Removed gzip_comp_level and worker_processes per user request
  },
  
  // Dropdowns (single selection from many options)
  selects: {
    worker_processes: { options: ['auto', '1', '2', '4', '8', '16'] },
    ssl_protocols: { options: ['TLSv1.2', 'TLSv1.3', 'TLSv1.2 TLSv1.3'] },
    user: { options: ['nginx', 'www-data', 'apache', 'nobody'] }
  },
  
  // Checkboxes (multiple selection)
  checkboxes: {
    gzip_types: { 
      options: [
        'text/plain',
        'text/css',
        'application/json',
        'application/javascript',
        'text/xml',
        'application/xml',
        'application/xml+rss',
        'text/javascript',
        'image/svg+xml'
      ]
    }
  }
};

export default function DirectiveInput({
  name,
  value,
  context,
  onChange,
  disabled = false,
  className = ''
}: DirectiveInputProps) {
  const [validation, setValidation] = useState<ValidationResult>({ isValid: true, errors: [] });
  const [isFocused, setIsFocused] = useState(false);

  const directiveInfo = nginxValidator.getDirectiveHelp(name);
  
  // Determine input type
  const getInputType = () => {
    if (directiveConfigs.toggles[name as keyof typeof directiveConfigs.toggles]) return 'toggle';
    if (directiveConfigs.radios[name as keyof typeof directiveConfigs.radios]) return 'radio';
    if (directiveConfigs.selects[name as keyof typeof directiveConfigs.selects]) return 'select';
    if (directiveConfigs.checkboxes[name as keyof typeof directiveConfigs.checkboxes]) return 'checkbox';
    return 'text';
  };
  
  const inputType = getInputType();
  const config = directiveConfigs.toggles[name as keyof typeof directiveConfigs.toggles] ||
                 directiveConfigs.radios[name as keyof typeof directiveConfigs.radios] ||
                 directiveConfigs.selects[name as keyof typeof directiveConfigs.selects] ||
                 directiveConfigs.checkboxes[name as keyof typeof directiveConfigs.checkboxes];

  useEffect(() => {
    if (value.trim()) {
      const result = nginxValidator.validateDirective(name, value, context);
      setValidation(result);
    } else {
      setValidation({ isValid: true, errors: [] });
    }
  }, [name, value, context]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  // Render functions for different input types
  const renderToggleSwitch = () => {
    const isOn = value === 'on' || value === 'true' || value === '1';
    
    return (
      <div className="flex items-center space-x-3">
        <Switch
          checked={isOn}
          onCheckedChange={(checked) => onChange(checked ? 'on' : 'off')}
          disabled={disabled}
        />
        <Label className="text-sm text-gray-300">
          {isOn ? 'Enabled' : 'Disabled'}
        </Label>
      </div>
    );
  };

  const renderRadioGroup = () => {
    if (!config?.options) return null;
    
    return (
      <RadioGroup
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        className="flex flex-wrap gap-4"
      >
        {config.options.map((option) => (
          <div key={option} className="flex items-center space-x-2">
            <RadioGroupItem value={option} id={`${name}-${option}`} />
            <Label htmlFor={`${name}-${option}`} className="text-sm text-gray-300 cursor-pointer">
              {option}
            </Label>
          </div>
        ))}
      </RadioGroup>
    );
  };

  const renderSelect = () => {
    if (!config?.options) return null;
    
    return (
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger className={`w-full bg-gray-800 text-white transition-colors ${
          validation.isValid ? 'border-gray-600' : 'border-red-500'
        }`}>
          <SelectValue placeholder={`Select ${name.replace(/_/g, ' ')}`} />
        </SelectTrigger>
        <SelectContent className="bg-gray-800 border-gray-600">
          {config.options.map((option) => (
            <SelectItem key={option} value={option} className="text-white hover:bg-gray-700 focus:bg-gray-700">
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };

  const renderCheckboxGroup = () => {
    if (!config?.options) return null;
    
    const selectedValues = value ? value.split(' ').filter(v => v.trim()) : [];
    
    const handleCheckboxChange = (option: string, checked: boolean) => {
      let newValues = [...selectedValues];
      if (checked) {
        if (!newValues.includes(option)) {
          newValues.push(option);
        }
      } else {
        newValues = newValues.filter(v => v !== option);
      }
      onChange(newValues.join(' '));
    };
    
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {config.options.map((option) => (
            <div key={option} className="flex items-center space-x-2">
              <Checkbox
                id={`${name}-${option}`}
                checked={selectedValues.includes(option)}
                onCheckedChange={(checked) => handleCheckboxChange(option, checked as boolean)}
                disabled={disabled}
              />
              <Label htmlFor={`${name}-${option}`} className="text-sm text-gray-300 cursor-pointer">
                {option}
              </Label>
            </div>
          ))}
        </div>
        {selectedValues.length > 0 && (
          <div className="text-xs text-gray-400">
            Selected: {selectedValues.join(', ')}
          </div>
        )}
      </div>
    );
  };

  const getInputClassName = () => {
    let baseClass = `
      w-full px-3 py-2 border rounded-lg text-sm
      transition-colors duration-200
      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
      disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed
      bg-gray-800 text-white placeholder-gray-400
    `;

    if (validation.isValid) {
      if (value.trim()) {
        baseClass += ' border-green-600 bg-gray-800';
      } else {
        baseClass += ' border-gray-600 bg-gray-800';
      }
    } else {
      baseClass += ' border-red-600 bg-gray-800';
    }

    return baseClass;
  };

  // Enhanced input for specific directives
  const renderEnhancedInput = () => {
    if (name === 'gzip_comp_level') {
      return (
        <div className="space-y-2">
          <Input
            type="number"
            min="1"
            max="9"
            value={value}
            onChange={handleInputChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            className={`directive-input ${validation.isValid ? 'border-gray-600' : 'border-red-500'}`}
            placeholder="Enter compression level (1-9)"
          />
          <div className="text-xs text-gray-400">
            Compression level: 1 (fastest) to 9 (best compression)
          </div>
        </div>
      );
    }
    
    return (
      <Input
        type="text"
        value={value}
        onChange={handleInputChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        disabled={disabled}
        className={`directive-input ${validation.isValid ? 'border-gray-600' : 'border-red-500'}`}
        placeholder={directiveInfo?.example || `Enter ${name} value`}
      />
    );
  };

  // Enhanced select for specific directives
  const renderEnhancedSelect = () => {
    if (name === 'worker_processes') {
      const workerOptions = [
        { value: 'auto', label: 'auto (recommended)' },
        { value: '1', label: '1 worker' },
        { value: '2', label: '2 workers' },
        { value: '4', label: '4 workers' },
        { value: '8', label: '8 workers' },
        { value: '16', label: '16 workers' }
      ];

      return (
        <div className="space-y-2">
          <Select
            value={value}
            onValueChange={onChange}
            disabled={disabled}
          >
            <SelectTrigger className={`w-full bg-gray-800 text-white transition-colors ${validation.isValid ? 'border-gray-600' : 'border-red-500'}`}>
              <SelectValue placeholder="Select worker processes..." />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-600">
              {workerOptions.map((option) => (
                <SelectItem key={option.value} value={option.value} className="text-white hover:bg-gray-700 focus:bg-gray-700">
                   {option.label}
                 </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="text-xs text-gray-400">
            Set to 'auto' to match CPU cores, or specify a number
          </div>
        </div>
      );
    }

    if (name === 'ssl_protocols') {
      const sslOptions = [
        { value: 'TLSv1.2', label: 'TLS 1.2 only' },
        { value: 'TLSv1.3', label: 'TLS 1.3 only (recommended)' },
        { value: 'TLSv1.2 TLSv1.3', label: 'TLS 1.2 and 1.3 (compatible)' }
      ];

      return (
        <div className="space-y-2">
          <Select
            value={value}
            onValueChange={onChange}
            disabled={disabled}
          >
            <SelectTrigger className={`w-full bg-gray-800 text-white transition-colors ${validation.isValid ? 'border-gray-600' : 'border-red-500'}`}>
              <SelectValue placeholder="Select SSL protocols..." />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-600">
               {sslOptions.map((option) => (
                <SelectItem key={option.value} value={option.value} className="text-white hover:bg-gray-700 focus:bg-gray-700">
                   {option.label}
                 </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="text-xs text-gray-400">
            TLS 1.3 is more secure, TLS 1.2 + 1.3 for broader compatibility
          </div>
        </div>
      );
    }

    if (name === 'user') {
      const userOptions = [
        { value: 'nginx', label: 'nginx (default)' },
        { value: 'www-data', label: 'www-data (Debian/Ubuntu)' },
        { value: 'apache', label: 'apache (CentOS/RHEL)' },
        { value: 'nobody', label: 'nobody (minimal privileges)' }
      ];

      return (
        <div className="space-y-2">
          <Select
            value={value}
            onValueChange={onChange}
            disabled={disabled}
          >
            <SelectTrigger className={`w-full bg-gray-800 text-white transition-colors ${validation.isValid ? 'border-gray-600' : 'border-red-500'}`}>
              <SelectValue placeholder="Select user..." />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-600">
               {userOptions.map((option) => (
                <SelectItem key={option.value} value={option.value} className="text-white hover:bg-gray-700 focus:bg-gray-700">
                   {option.label}
                 </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="text-xs text-gray-400">
            Choose the system user for nginx worker processes
          </div>
        </div>
      );
    }

    return renderSelect();
  };

  return (
    <div className={`directive-input-container space-y-2 ${className}`}>
      {/* Label with Tooltip */}
      <div className="directive-header flex items-center justify-between">
        <div className="label-section flex items-center space-x-2">
          {directiveInfo ? (
            <Tooltip
              content={
                <div className="tooltip-content space-y-3 max-w-sm">
                  <div className="description-section">
                    <p className="tooltip-title font-medium text-white mb-1">Description:</p>
                    <p className="tooltip-description text-gray-200 text-xs">{directiveInfo.description}</p>
                  </div>
                  <div className="example-section">
                    <p className="tooltip-title font-medium text-white mb-1">Example:</p>
                    <code className="tooltip-example text-green-300 bg-gray-700 px-2 py-1 rounded text-xs block">
                      {directiveInfo.example}
                    </code>
                  </div>
                  <div className="context-section">
                    <p className="tooltip-title font-medium text-white mb-1">Valid contexts:</p>
                    <p className="tooltip-context text-gray-200 text-xs">{directiveInfo.context.join(', ')}</p>
                  </div>
                  <div className="documentation-section border-t border-gray-600 pt-2">
                    <p className="tooltip-title font-medium text-white mb-1">Documentation:</p>
                    <a 
                      href={`https://nginx.org/en/docs/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 text-xs underline"
                    >
                      View Nginx Documentation →
                    </a>
                  </div>
                </div>
              }
              position="top"
            >
              <label className="directive-label block text-sm font-medium text-white  hover:text-blue-300 transition-colors">
                {name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </label>
            </Tooltip>
          ) : (
            <label className="directive-label block text-sm font-medium text-white">
              {name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </label>
          )}
        </div>
      </div>

      {/* Input Field */}
      <div className="input-wrapper relative">
        {inputType === 'toggle' && renderToggleSwitch()}
        {inputType === 'radio' && renderRadioGroup()}
        {inputType === 'select' && renderEnhancedSelect()}
        {inputType === 'checkbox' && renderCheckboxGroup()}
        {inputType === 'text' && renderEnhancedInput()}
      </div>



      {/* Validation Errors */}
      {!validation.isValid && validation.errors.length > 0 && (
        <div className="validation-errors bg-red-900 border border-red-700 rounded-md p-3">
          {validation.errors.map((error: string, index: number) => (
            <div key={index} className="error-item flex items-start space-x-2 text-sm text-red-300">
              <AlertCircle className="error-item-icon w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <span className="error-message">{error}</span>
            </div>
          ))}
        </div>
      )}

      {/* Focus hint for complex directives */}
        {isFocused && directiveInfo && directiveInfo.example && (
          <div className="focus-hint text-xs text-gray-400">
            Example: <code className="hint-example bg-gray-800 text-green-400 px-1 py-0.5 rounded">{directiveInfo.example}</code>
          </div>
        )}
    </div>
  );
}