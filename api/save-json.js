import { saveFile } from '../lib/drive.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const { filename, content, folderId, makeSharable } = req.body || {};
    const name = filename || `family_interview_${new Date().toISOString()}.json`;
    const body = Buffer.from(content || '{}', 'utf8');
    const result = await saveFile({
      name,
      mimeType: 'application/json',
      body,
      folderId,
      makeSharable: !!makeSharable
    });
    res.status(200).json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}
