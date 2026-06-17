exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Metodo nao permitido' });
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const key = String(body.openaiKey || '').trim();
    const audioBase64 = String(body.audioBase64 || '');
    const fileName = String(body.fileName || 'proposta-luzsol.wav');
    const mimeType = String(body.mimeType || 'audio/wav');
    const prompt = String(body.prompt || '');

    if (!key) return json(400, { error: 'Chave OpenAI nao informada.' });
    if (!audioBase64) return json(400, { error: 'Audio nao recebido.' });

    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const form = new FormData();
    form.append('model', 'gpt-4o-mini-transcribe');
    form.append('language', 'pt');
    if (prompt) form.append('prompt', prompt);
    form.append('file', new Blob([audioBuffer], { type: mimeType }), fileName);

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}` },
      body: form,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.error) {
      return json(response.status || 500, {
        error: data.error?.message || `Erro OpenAI HTTP ${response.status}`,
      });
    }

    return json(200, { text: data.text || '' });
  } catch (error) {
    return json(500, { error: error.message || 'Erro ao transcrever audio.' });
  }
};

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify(body),
  };
}
