export const AppLogo = ({ className = 'h-10 w-10 rounded-2xl', alt = 'SCO Lib Icon' }) => {
  return (
    <img
      src="/app-icon.svg"
      alt={alt}
      className={`object-cover shadow-sm ${className}`}
    />
  );
};
