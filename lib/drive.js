import { google } from 'googleapis';

const SCOPES = ['https://www.googleapis.com/auth/drive'];

function getDriveClient() {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  if (!clientEmail || !privateKey) {
    throw new Error('Missing GOOGLE_SERVICE_ACCOUNT_EMAIL or GOOGLE_PRIVATE_KEY');
  }
  const auth = new google.auth.JWT(clientEmail, null, privateKey, SCOPES);
  return google.drive({ version: 'v3', auth });
}

function getTargetFolderId(folderId) {
  return folderId || process.env.DRIVE_DEFAULT_FOLDER_ID || null;
}

async function getOrCreateChildFolder({ name, parentId, makeSharable }) {
  const drive = getDriveClient();
  const targetParentId = getTargetFolderId(parentId);
  if (!targetParentId) {
    throw new Error('Missing target folder. Provide folderId or set DRIVE_DEFAULT_FOLDER_ID');
  }

  const list = await drive.files.list({
    q: `mimeType = 'application/vnd.google-apps.folder' and name = '${name.replace(/'/g, "\\'")}' and '${targetParentId}' in parents and trashed = false`,
    fields: 'files(id, name, webViewLink)'
  });
  const existing = list.data.files && list.data.files[0];
  if (existing) {
    return { folderId: existing.id, url: existing.webViewLink };
  }

  const created = await drive.files.create({
    requestBody: {
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [targetParentId]
    },
    fields: 'id, webViewLink'
  });

  if (makeSharable) {
    await drive.permissions.create({
      fileId: created.data.id,
      requestBody: { type: 'anyone', role: 'reader' }
    });
  }

  return { folderId: created.data.id, url: created.data.webViewLink };
}

async function saveFile({ name, mimeType, body, folderId, makeSharable }) {
  const drive = getDriveClient();
  const targetFolderId = getTargetFolderId(folderId);
  if (!targetFolderId) {
    throw new Error('Missing target folder. Provide folderId or set DRIVE_DEFAULT_FOLDER_ID');
  }

  const created = await drive.files.create({
    requestBody: {
      name,
      parents: [targetFolderId]
    },
    media: {
      mimeType,
      body
    },
    fields: 'id, webViewLink'
  });

  if (makeSharable) {
    await drive.permissions.create({
      fileId: created.data.id,
      requestBody: { type: 'anyone', role: 'reader' }
    });
  }

  return { fileId: created.data.id, fileUrl: created.data.webViewLink, folderId: targetFolderId };
}

export { getOrCreateChildFolder, saveFile };
