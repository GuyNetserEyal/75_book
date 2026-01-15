
const DEFAULT_FOLDER_NAME = 'Family Interview Responses';

function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('ראיון משפחתי — עריכה ושמירה ל‑Drive')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getTargetFolder_(folderId) {
  if (folderId) {
    try { return DriveApp.getFolderById(folderId); } catch (e) {}
  }
  const iter = DriveApp.getFoldersByName(DEFAULT_FOLDER_NAME);
  return iter.hasNext() ? iter.next() : DriveApp.createFolder(DEFAULT_FOLDER_NAME);
}

function saveJSON(filename, content, folderId, makeSharable) {
  const folder = getTargetFolder_(folderId);
  const blob = Utilities.newBlob(content || '{}', 'application/json', filename || ('family_interview_' + new Date().toISOString() + '.json'));
  const file = folder.createFile(blob);
  if (makeSharable) {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  }
  return { ok: true, fileId: file.getId(), fileUrl: file.getUrl(), folderId: folder.getId() };
}

function saveAttachment(filename, dataUrl, folderId, makeSharable) {
  const folder = getTargetFolder_(folderId);
  const m = /^data:([\w\/\-\+\.]+);base64,(.*)$/.exec(dataUrl || '');
  if (!m) { throw new Error('Invalid dataURL'); }
  const mimeType = m[1];
  const bytes = Utilities.base64Decode(m[2]);
  const blob = Utilities.newBlob(bytes, mimeType, filename || ('attachment_' + Date.now()));
  const file = folder.createFile(blob);
  if (makeSharable) {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  }
  return { ok: true, fileId: file.getId(), fileUrl: file.getUrl(), folderId: folder.getId(), mimeType: mimeType };
}

function createChildFolder(name, parentId, makeSharable) {
  var parent = parentId ? DriveApp.getFolderById(parentId) : getTargetFolder_(null);
  var child = parent.createFolder(name || ('assets_' + Date.now()));
  if (makeSharable) child.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok:true, folderId: child.getId(), url: child.getUrl() };
}

function getOrCreateChildFolder(name, parentId, makeSharable) {
  var parent = parentId ? DriveApp.getFolderById(parentId) : getTargetFolder_(null);
  var targetName = name || ('assets_' + Date.now());
  var iter = parent.getFoldersByName(targetName);
  var child = iter.hasNext() ? iter.next() : parent.createFolder(targetName);
  if (makeSharable) child.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok:true, folderId: child.getId(), url: child.getUrl() };
}

function listSaves(folderId) {
  const folder = getTargetFolder_(folderId);
  const it = folder.getFiles();
  const out = [];
  while (it.hasNext()) {
    const f = it.next();
    out.push({ id: f.getId(), name: f.getName(), url: f.getUrl(), created: f.getDateCreated() });
  }
  return { ok: true, folderId: folder.getId(), files: out };
}
