import React from "react";

const Select = ({
  label,
  error,
  register,
  name,
  options = [],
  placeholder = "Select...",
  className = "",
  ...props
}) => {
  return (
    <div className="mb-4">
      {label && <label className="block mb-1">{label}</label>}
      <select
        className={`w-full px-3 py-2 border ${className}`}
        {...(register ? register(name) : {})}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option, index) => (
          <option key={index} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default Select;
