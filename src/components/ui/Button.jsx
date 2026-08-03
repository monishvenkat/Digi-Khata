function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  const variants = {
    primary:
      "bg-green-600 hover:bg-green-700 text-white",

    secondary:
      "bg-slate-100 hover:bg-slate-200 text-slate-800",

    danger:
      "bg-red-600 hover:bg-red-700 text-white",

    outline:
      "border border-slate-300 hover:bg-slate-50 text-slate-800",
  };

  return (
    <button
      className={`px-5 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;