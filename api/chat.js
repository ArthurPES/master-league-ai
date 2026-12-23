export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { prompt } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;
        const host = ['generativelanguage', 'googleapis', 'com'].join('.');
    const path = '/v1beta/models/gemini-3-flash-preview:generateContent';
    const url = 'https://' + host + path + '?key=' + apiKey;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        tools: [{ googleSearch: {} }]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(500).json({ error: data.error?.message || 'Erro no Gemini' });
    }

    const candidate = data.candidates?.[0];
    const text = candidate?.content?.parts?.[0]?.text || '';
    const chunks = candidate?.groundingMetadata?.groundingChunks || [];
    const sources = chunks.filter(c => c.web).map(c => ({ title: c.web.title, url: c.web.uri }));

    return res.status(200).json({ text, sources });
  } catch (error) {
    return res.status(500).json({ error: 'Erro interno no servidor' });
  }
}
