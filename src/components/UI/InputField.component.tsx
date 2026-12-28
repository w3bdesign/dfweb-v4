import React from "react";
import { UseFormRegister, FieldValues, Path } from "react-hook-form";

import { createRegisterOptions } from "./utils/InputField.utils";

interface InputProps<T extends FieldValues> {
  readonly name: Path<T>;
  readonly label: string;
  readonly htmlFor: string;
  readonly isRequired?: boolean;
  readonly inputPattern?: RegExp;
  readonly title?: string;
  readonly type?: "input" | "tel" | "textarea";
  readonly register: UseFormRegister<T>;
  readonly error?: string;
  readonly autoComplete?: string;
  readonly spellCheck?: boolean;
  readonly inputMode?: "text" | "tel" | "email" | "numeric";
}

/**
 * InputField component for rendering form inputs
 * @template T - Type extending FieldValues
 * @param {InputProps<T>} props - The props for the InputField component
 * @returns {JSX.Element} The rendered InputField component
 */
function InputField<T extends FieldValues>({
  name,
  label,
  inputPattern,
  isRequired,
  htmlFor,
  title,
  type = "input",
  register,
  error,
  autoComplete,
  spellCheck,
  inputMode,
  ...props
}: InputProps<T>) {
  const sharedClasses =
    "peer block text-base md:text-xl w-64 p-2 bg-gray-800 text-slate-100 border-gray-500/50 border rounded-sm outline-hidden hover:border-gray-400 focus:border-[var(--matrix-dark)] placeholder-gray-300/0 transition duration-200 cursor-text";

  const registerOptions = createRegisterOptions<T>(
    isRequired,
    inputPattern,
    title,
  );

  // The error is referenced only while it is shown
  const errorId = `${htmlFor}-error`;
  const ariaProps = {
    "aria-required": isRequired || undefined,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? errorId : undefined,
  };

  return (
    <div className="relative my-2 flex flex-col items-center">
      <div className="relative">
        {type !== "textarea" ? (
          <input
            id={htmlFor}
            type={type === "tel" ? "tel" : "text"}
            placeholder={label}
            className={`${sharedClasses} ${error ? "border-red-500" : ""}`}
            autoComplete={autoComplete}
            spellCheck={spellCheck}
            inputMode={inputMode}
            {...register(name, {
              ...registerOptions,
              setValueAs: (v: string) => v?.trim(), // Trim whitespace
            })}
            {...ariaProps}
            {...props}
          />
        ) : (
          <textarea
            id={htmlFor}
            placeholder={label}
            className={`${sharedClasses} ${error ? "border-red-500" : ""}`}
            spellCheck={spellCheck}
            {...register(name, {
              ...registerOptions,
              setValueAs: (v: string) => v?.trim(), // Trim whitespace
            })}
            {...ariaProps}
            {...props}
          ></textarea>
        )}
        <label
          htmlFor={htmlFor}
          className={`cursor-text absolute left-1 top-0 z-10 origin-[0] -translate-y-8 scale-75 transform bg-gray-800 px-2 text-slate-100 duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-10 peer-focus:scale-75 peer-focus:px-2 peer-focus:bg-gray-800 ${
            // Removed peer-focus:text-primary
            type === "textarea" ? "peer-focus:-top-4" : ""
          }`}
        >
          {label}
        </label>
      </div>
      {error && (
        <span id={errorId} className="text-red-500 text-sm mt-1">
          {error}
        </span>
      )}
    </div>
  );
}

export default InputField;
