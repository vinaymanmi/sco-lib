/**
 * Validates and parses Google Drive / Google Docs URLs.
 * Supports:
 * - https://drive.google.com/file/d/<FILE_ID>/view
 * - https://drive.google.com/open?id=<FILE_ID>
 * - https://drive.google.com/uc?id=<FILE_ID>
 * - https://docs.google.com/(document|spreadsheets|presentation)/d/<FILE_ID>/...
 * - https://drive.google.com/drive/folders/<FOLDER_ID>
 */
const ALLOWED_HOSTS = new Set([
  'drive.google.com',
  'docs.google.com',
]);

const parseGoogleDriveUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { isValid: false, error: 'Google Drive URL is required.' };
  }

  const trimmed = rawUrl.trim();
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { isValid: false, error: 'Please enter a valid URL starting with https://.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { isValid: false, error: 'URL must use http or https protocol.' };
  }

  if (!ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
    return {
      isValid: false,
      error: 'URL must be a valid Google Drive or Google Docs link (drive.google.com or docs.google.com).',
    };
  }

  const pathname = parsed.pathname;

  // Folder URL
  const folderMatch = pathname.match(/\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]{10,})/);
  if (folderMatch) {
    const folderId = folderMatch[1];
    return {
      isValid: true,
      isFolder: true,
      fileId: folderId,
      viewUrl: `https://drive.google.com/drive/folders/${folderId}`,
      previewUrl: `https://drive.google.com/embeddedfolderview?id=${folderId}#list`,
      downloadUrl: `https://drive.google.com/drive/folders/${folderId}`,
    };
  }

  // Standard file /d/<id> or docs /d/<id>
  const filePathMatch = pathname.match(/\/(?:file|document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]{10,})/);
  const queryId = parsed.searchParams.get('id');
  const fileId = filePathMatch ? filePathMatch[1] : (queryId && /^[a-zA-Z0-9_-]{10,}$/.test(queryId) ? queryId : null);

  if (!fileId) {
    return {
      isValid: false,
      error: 'Could not extract a valid Google Drive file ID from this URL. Use a link like https://drive.google.com/file/d/FILE_ID/view.',
    };
  }

  // Handle Google Docs/Slides/Sheets vs Drive PDF file
  if (parsed.hostname.toLowerCase() === 'docs.google.com') {
    const typeMatch = pathname.match(/\/(document|spreadsheets|presentation)\/d\//);
    const docType = typeMatch ? typeMatch[1] : 'document';
    return {
      isValid: true,
      isFolder: false,
      fileId,
      viewUrl: trimmed,
      previewUrl: `https://docs.google.com/${docType}/d/${fileId}/preview`,
      downloadUrl: `https://docs.google.com/${docType}/d/${fileId}/export?format=pdf`,
    };
  }

  return {
    isValid: true,
    isFolder: false,
    fileId,
    viewUrl: `https://drive.google.com/file/d/${fileId}/view`,
    previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
    downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
  };
};

module.exports = { parseGoogleDriveUrl };
