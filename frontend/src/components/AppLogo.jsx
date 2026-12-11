export const AppLogo = ({ className = 'h-10 w-10 rounded-2xl', alt = 'SCO Lib Icon' }) => {
  return (
    <img
      src="/app-icon.jpg"
      alt={alt}
      onError={(e) => {
        if (!e.currentTarget.dataset.fallbackUsed) {
          e.currentTarget.dataset.fallbackUsed = 'true';
          e.currentTarget.src = '/app-icon.svg';
        }
      }}
      className={`object-cover shadow-sm ${className}`}
    />
  );
};
