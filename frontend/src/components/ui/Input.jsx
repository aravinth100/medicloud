import React from 'react';

const Input = ({
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required = false,
  className = '',
  icon: Icon = null,
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={name} className="text-xs font-semibold tracking-wide text-slate-400">
          {label} {required && <span className="text-cyan-400">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          className={`w-full py-3 px-4 ${
            Icon ? 'pl-10' : ''
          } bg-slate-800/40 text-slate-100 placeholder-slate-500 text-sm border ${
            error ? 'border-rose-500/50 focus:border-rose-500' : 'border-slate-700/60 focus:border-cyan-400'
          } rounded-xl outline-none transition-all duration-300 backdrop-blur-md focus:ring-2 focus:ring-cyan-400/20`}
          {...props}
        />
      </div>
      {error && (
        <span className="text-xs text-rose-400 font-medium mt-0.5">
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;
