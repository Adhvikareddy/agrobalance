import React from 'react'

interface Option {
  value: string
  label: string
}

interface FormFieldProps {
  label: string
  name: string
  type?: string
  value?: string | number
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void
  placeholder?: string
  required?: boolean
  disabled?: boolean
  options?: Option[]
  error?: string
  helpText?: string
  multiline?: boolean
  rows?: number
}

export default function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required,
  disabled,
  options,
  error,
  helpText,
  multiline,
  rows = 3,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="label-field">
        {label} {required && <span className="text-red-600 font-bold">*</span>}
      </label>

      {options ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className="input-field bg-white"
        >
          <option value="">-- Select --</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : multiline ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          rows={rows}
          className="input-field"
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className="input-field"
        />
      )}

      {helpText && <p className="text-sm text-gray-500">{helpText}</p>}
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
    </div>
  )
}

