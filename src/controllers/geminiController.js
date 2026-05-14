import { chatWithGemini } from '../services/geminiService.js';

// recebe a mensagem do utilizador e transmite a resposta do Gemini via streaming
export const postChat = async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        if (!message || typeof message !== 'string') {
            return res.status(400).json({ error: 'message é obrigatório' });
        }

        await chatWithGemini(message, history, res);
    } catch (error) {
        console.error('Erro no chat com Gemini:', error.message);
        // só envia erro JSON se o streaming ainda não começou
        if (!res.headersSent) {
            res.status(500).json({ error: 'Erro ao comunicar com o Gemini' });
        }
    }
};
