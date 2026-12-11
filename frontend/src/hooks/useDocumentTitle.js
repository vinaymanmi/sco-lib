import { useEffect } from 'react';

export const useDocumentTitle = (title, description) => {
  useEffect(() => {
    const baseTitle = 'SCO Lib | Shri Channaveereshwar Online Library';
    document.title = title ? `${title} – ${baseTitle}` : baseTitle;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [title, description]);
};
