function parseDataUrl(dataUrl) {
  const match = /^data:([\w\/\-\+\.]+);base64,(.*)$/.exec(dataUrl || '');
  if (!match) {
    throw new Error('Invalid dataURL');
  }
  return { mimeType: match[1], base64: match[2] };
}

export { parseDataUrl };
