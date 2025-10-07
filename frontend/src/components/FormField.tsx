import React from 'react';
import { HelpCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface FormFieldProps {
  label: string;
  type: 'text' | 'number' | 'boolean' | 'textarea' | 'select';
  value: any;
  onChange: (value: any) => void;
  placeholder?: string;
  description?: string | React.ReactNode;
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  type,
  value,
  onChange,
  placeholder,
  description,
  required = false,
  options
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newValue = type === 'number' ? e.target.value : 
                    type === 'boolean' ? (e.target as HTMLInputElement).checked : 
                    e.target.value;
    onChange(newValue);
  };

  const handleSelectChange = (value: string) => {
    onChange(value);
  };

  return (
    <div className="form-field form-group">
      <label className="field-label form-label">
        <span className="label-text">{label}</span>
        {required && <span className="required-indicator text-red-500 ml-1">*</span>}
      </label>
      
      {type === 'boolean' ? (
        <div className="checkbox-field flex items-center">
          <input
            type="checkbox"
            checked={value}
            onChange={handleChange}
            className="checkbox-input h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
          />
          <span className="checkbox-description ml-2 text-sm text-gray-600">{description}</span>
        </div>
      ) : type === 'textarea' ? (
        <>
          <textarea
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            rows={4}
            className="textarea-input form-input"
          />
          {description && (
            <div className="field-description flex items-start mt-1">
              <HelpCircle className="description-icon h-4 w-4 text-gray-400 mr-1 mt-0.5 flex-shrink-0" />
              <div className="description-text text-sm text-gray-600">{description}</div>
            </div>
          )}
        </>
      ) : type === 'select' ? (
        <>
          <Select value={value} onValueChange={handleSelectChange}>
            <SelectTrigger className="w-full bg-gray-800 border-gray-600 text-white transition-colors">
              <SelectValue placeholder="Select an option" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-600">
              {options?.map((option: { value: string; label: string }) => (
                <SelectItem key={option.value} value={option.value} className="text-white hover:bg-gray-700 focus:bg-gray-700">
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description && (
            <div className="field-description flex items-start mt-1">
              <HelpCircle className="description-icon h-4 w-4 text-gray-400 mr-1 mt-0.5 flex-shrink-0" />
              <div className="description-text text-sm text-gray-600">{description}</div>
            </div>
          )}
        </>
      ) : (
        <>
          <input
            type={type}
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            className="text-input form-input"
          />
          {description && (
            <div className="field-description flex items-start mt-1">
              <HelpCircle className="description-icon h-4 w-4 text-gray-400 mr-1 mt-0.5 flex-shrink-0" />
              <div className="description-text text-sm text-gray-600">{description}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default FormField;