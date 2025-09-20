import React from "react";

const Input = ({
  label,
  error,
  register,
  name,
  type = "text",
  placeholder = "",
  className = "",
  ...props
}) => {
  return (
    <div className="mb-4">
      {label && <label className="block mb-1">{label}</label>}
      <input
        autocomplete="off"
        type={type}
        placeholder={placeholder}
        className={`w-full px-3 py-2 border ${className}`}
        {...(register ? register(name) : {})}
        {...props}
      />
      {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default Input;
