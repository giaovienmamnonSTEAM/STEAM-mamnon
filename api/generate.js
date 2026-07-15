// Vercel Serverless Function — proxy gọi Anthropic API.
// Giữ ANTHROPIC_API_KEY ở phía server (biến môi trường trên Vercel),
// KHÔNG bao giờ lộ ra trình duyệt của người dùng.
//
// Thiết lập trên Vercel: Project Settings → Environment Variables
//   ANTHROPIC_API_KEY = sk-ant-xxxxxxxx

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Thiếu ANTHROPIC_API_KEY trên server. Vào Vercel → Settings → Environment Variables để thêm.'
    });
  }

  const { system, messages } = req.body || {};
  if (!system || !messages) {
    return res.status(400).json({ error: 'Thiếu tham số system hoặc messages.' });
  }

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 8000,
        system,
        messages
      })
    });

    const data = await anthropicRes.json();

    if (!anthropicRes.ok) {
      return res.status(anthropicRes.status).json(data);
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Lỗi không xác định khi gọi Anthropic API.' });
  }
}
