import { forwardRef } from "react";

const VARIANTS = {
  ghost: "text-slate-500 hover:text-slate-700 hover:bg-slate-100",
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  danger: "text-red-500 hover:text-red-600 hover:bg-red-50",
  outline: "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50",
};

const SIZES = {
  sm: "p-1.5 text-xs",
  md: "p-2",
};

const Button = forwardRef(function Button(
  { variant = "ghost", size = "md", className = "", type = "button", children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center gap-1 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

export default Button;
