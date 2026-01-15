import { saveFile } from '../lib/drive.js';
import { parseDataUrl } from '../lib/data-url.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const { filename, dataUrl, folderId, makeSharable } = req.body || {};
    const { mimeType, base64 } = parseDataUrl(dataUrl || '');
    const body = Buffer.from(base64, 'base64');
    const result = await saveFile({
      name: filename || `attachment_${Date.now()}`,
      mimeType,
      body,
      folderId,
      makeSharable: !!makeSharable
    });
    res.status(200).json({ ok: true, mimeType, ...result });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}
