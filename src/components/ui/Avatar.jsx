function Avatar({ name, size = "md" }) {
  const sizes = {
    sm: "w-10 h-10 text-base",
    md: "w-14 h-14 text-lg",
    lg: "w-20 h-20 text-3xl",
  };

  return (
    <div
      className={`${sizes[size]} rounded-full bg-green-100 text-green-700 font-bold flex items-center justify-center`}
    >
      {name?.charAt(0).toUpperCase()}
    </div>
  );
}

export default Avatar;