import React from 'react';
import { Upload, X, FileText } from 'lucide-react';

export interface InputGroupProps {
  label: string;
  name: string;
  value: any;
  onChange: any;
  required?: boolean;
  type?: string;
  placeholder?: string;
  min?: string;
}

export const InputGroup: React.FC<InputGroupProps> = ({ 
  label, 
  name, 
  value, 
  onChange, 
  required, 
  type = 'text', 
  placeholder,
  min 
}) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    <input 
      type={type} 
      name={name} 
      value={value} 
      onChange={onChange} 
      required={required}
      placeholder={placeholder}
      min={min}
      className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all"
    />
  </div>
);

export interface TextAreaGroupProps {
  label: string;
  name: string;
  value: any;
  onChange: any;
  required?: boolean;
  placeholder?: string;
  rows?: number;
}

export const TextAreaGroup: React.FC<TextAreaGroupProps> = ({ 
  label, 
  name, 
  value, 
  onChange, 
  required, 
  placeholder,
  rows = 4 
}) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    <textarea 
      name={name} 
      value={value} 
      onChange={onChange} 
      required={required}
      placeholder={placeholder}
      rows={rows}
      className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all"
    />
  </div>
);

export interface SelectGroupProps {
  label: string;
  name: string;
  value: any;
  onChange: any;
  required?: boolean;
  options: { value: string; label: string }[];
}

export const SelectGroup: React.FC<SelectGroupProps> = ({ 
  label, 
  name, 
  value, 
  onChange, 
  required, 
  options 
}) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    <select 
      name={name} 
      value={value} 
      onChange={onChange} 
      required={required}
      className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all"
    >
      <option value="">Select...</option>
      {options.map(option => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  </div>
);

export interface RadioGroupProps {
  label: string;
  name: string;
  value: any;
  onChange: any;
  options: { value: string; label: string }[];
}

export const RadioGroup: React.FC<RadioGroupProps> = ({ 
  label, 
  name, 
  value, 
  onChange, 
  options 
}) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    <div className="flex gap-4 p-2">
      {options.map(option => (
        <label key={option.value} className="flex items-center gap-2 cursor-pointer">
          <input 
            type="radio" 
            name={name} 
            value={option.value} 
            checked={value === option.value} 
            onChange={() => onChange({ target: { name, value: option.value } })} 
          />
          <span className="text-sm">{option.label}</span>
        </label>
      ))}
    </div>
  </div>
);

export interface FileUploadProps {
  label: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileName: string | null;
  onRemove: () => void;
  accept?: string;
  maxSize?: number; // in MB
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  label, 
  onChange, 
  fileName, 
  onRemove, 
  accept = "image/*,application/pdf",
  maxSize = 5 
}) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    {!fileName ? (
      <div className="relative border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer group">
        <input 
          type="file" 
          className="absolute inset-0 opacity-0 cursor-pointer" 
          onChange={onChange}
          accept={accept}
        />
        <Upload className="w-8 h-8 text-gray-400 group-hover:text-blue-500 transition-colors mb-2" />
        <p className="text-sm font-medium text-gray-600">Click to upload file</p>
        <p className="text-xs text-gray-400">Maximum file size: {maxSize}MB</p>
      </div>
    ) : (
      <div className="flex items-center justify-between p-3 border rounded-lg bg-blue-50 border-blue-100">
        <div className="flex items-center gap-3 overflow-hidden">
          <FileText className="w-5 h-5 text-blue-600 shrink-0" />
          <span className="text-sm font-medium text-blue-800 truncate">{fileName}</span>
        </div>
        <button 
          type="button" 
          onClick={onRemove}
          className="p-1 hover:bg-blue-100 rounded-full text-blue-600"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    )}
  </div>
);
