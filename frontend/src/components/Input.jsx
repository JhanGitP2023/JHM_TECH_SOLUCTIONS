import React from "react";
const Input = ({
    label, 
    type = "text",
    name,
    placeholder = "",
    value = "",
    onChange,
    required = false,
    disabled = false,
    minLength,
    maxLength,
}) => {
    return (
        <div>
            <label htmlFor={name} className="mb-2 block text-sm font-semibold text-gray-700">
                {label}
                {required && <span className="ml-1 text-red-500" aria-hidden="true">*</span>}
            </label>
            <input type={type} id={name}
                name={name} placeholder={placeholder}
                value={value} onChange={onChange}
                required={required} disabled={disabled}
                minLength={minLength} maxLength={maxLength}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 placeholder-gray-400 outline-none transition duration-200 hover:border-gray-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 disabled:cursor-not-allowed disabled:bg-gray-100" />
        </div>
    );
};
export default Input;
