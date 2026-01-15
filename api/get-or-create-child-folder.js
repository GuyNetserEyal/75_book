import { getOrCreateChildFolder } from '../lib/drive.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const { name, parentId, makeSharable } = req.body || {};
    const result = await getOrCreateChildFolder({
      name,
      parentId,
      makeSharable: !!makeSharable
    });
    res.status(200).json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}
