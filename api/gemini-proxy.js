// Este é um exemplo de uma função de servidor (serverless function).
// O nome do arquivo geralmente determina a URL. Ex: /api/gemini-proxy.js -> se torna o endpoint /api/gemini-proxy

// Esta função lida com as requisições que chegam.
export default async function handler(req, res) {
  // Apenas permite requisições do tipo POST
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  // Pega o "prompt" que o frontend enviou no corpo da requisição
  const { prompt } = req.body;

  // Se não houver prompt, retorna um erro
  if (!prompt) {
    return res.status(400).json({ error: 'O prompt é obrigatório.' });
  }

  // Pega a chave da API de uma variável de ambiente (muito mais seguro!)
  // Você configura isso no painel da sua hospedagem (Vercel, Netlify, etc.)
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'A chave da API não foi configurada no servidor.' });
  }

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

  try {
    // Prepara os dados para enviar à API do Gemini
    const payload = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    };

    // Faz a chamada para a API do Gemini a partir do servidor
    const geminiResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!geminiResponse.ok) {
      // Se a resposta do Gemini não for boa, repassa o erro
      const errorText = await geminiResponse.text();
      console.error("Erro da API Gemini:", errorText);
      return res.status(geminiResponse.status).json({ error: `Erro da API Gemini: ${errorText}` });
    }

    // Pega a resposta do Gemini e a envia de volta para o seu site (frontend)
    const data = await geminiResponse.json();
    res.status(200).json(data);

  } catch (error) {
    console.error("Erro no servidor proxy:", error);
    res.status(500).json({ error: 'Ocorreu um erro interno no servidor.' });
  }
}
