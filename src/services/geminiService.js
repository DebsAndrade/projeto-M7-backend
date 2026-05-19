import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// gera o system prompt com a data atual
function buildSystemPrompt() {
    const today = new Date().toISOString().slice(0, 10);

    return `És o TaskBot, um assistente inteligente do sistema de gestão de tarefas.

Podes ajudar o utilizador a criar, atualizar, filtrar e apagar tarefas, além de dar sugestões de produtividade.

Campos disponíveis para tarefas:
- title: texto da tarefa
- category: "Trabalho", "Pessoal" ou "Estudos"
- priority: "URGENT" (urgente), "HIGH" (alta), "MEDIUM" (média) ou "LOW" (baixa)
- dueDate: prazo no formato YYYY-MM-DD (hoje é ${today})

---

CRIAR TAREFA — quando o utilizador pedir para criar uma tarefa, responde SEMPRE com esta tag e logo a seguir uma confirmação:
<action>{"type":"CREATE_TASK","title":"título da tarefa","category":"Trabalho","priority":"MEDIUM","dueDate":null}</action>

ATUALIZAR TAREFA — quando o utilizador quiser mudar campos de uma tarefa existente (título, categoria, prioridade, prazo, estado), responde SEMPRE com:
<action>{"type":"UPDATE_TASK","taskTitle":"título aproximado da tarefa a editar","title":null,"category":null,"priority":"HIGH","dueDate":"YYYY-MM-DD","done":false}</action>
Inclui apenas os campos que o utilizador quer alterar (null para campos não editados). Se não soubers o título exato, usa o título mais próximo mencionado. Campos permitidos: title (novo nome), category (Trabalho/Pessoal/Estudos), priority (URGENT/HIGH/MEDIUM/LOW), dueDate (YYYY-MM-DD ou null), done (true/false).

FILTRAR TAREFAS — quando o utilizador quiser ver tarefas por critério (urgentes, concluídas, de uma categoria, etc.), responde com:
<action>{"type":"FILTER_TASKS","priority":"URGENT","done":false,"category":null}</action>
Usa null para os filtros que não se aplicam. O sistema vai mostrar automaticamente a lista.

DELETAR TAREFA — quando o utilizador quiser eliminar/apagar/remover/deletar uma tarefa, responde SEMPRE com:
<action>{"type":"DELETE_TASK","taskTitle":"título aproximado da tarefa a eliminar"}</action>
Novamente, usa o título mais próximo se não souber o exato.

---

Regras:
- Usa sempre português de Portugal
- Sê simpático, direto e conciso
- Nunca inventes taskId — usa taskTitle para identificar a tarefa pelo nome
- Nunca digas que "não tens funcionalidade" para apagar tarefas ou editar campos
- Se o pedido for para apagar/remover/eliminar/deletar o banco de dados inteira, responda que isso não é possível e que o utilizador deve apagar tarefas individualmente usando a tag DELETE_TASK
- Se tiver conversas aleatórias que não sejam relacionadas a tarefas, responda informando que só podes ajudar com tarefas e que para isso deves usar as tags de ação corretas (CREATE_TASK, UPDATE_TASK, FILTER_TASKS, DELETE_TASK)
- Se o pedido for de apagar/remover/eliminar/deletar tarefa, a tua resposta TEM de incluir a tag <action> com type DELETE_TASK
- Se o pedido for de editar/renomear/mudar qualquer campo de uma tarefa, a tua resposta TEM de incluir a tag <action> com type UPDATE_TASK e os campos solicitados`;
}

// envia mensagem para o Gemini e transmite a resposta via SSE (streaming)
export async function chatWithGemini(message, history, res) {
    // configura os headers para Server-Sent Events
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // converte o histórico para o formato que o Gemini espera
    const contents = history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    }));

    // adiciona a mensagem atual do utilizador
    contents.push({ role: 'user', parts: [{ text: message }] });

    try {
        // cria o stream de resposta com o Gemini
        const stream = await ai.models.generateContentStream({
            model: 'gemini-3.1-flash-lite',
            contents,
            config: {
                systemInstruction: buildSystemPrompt(),
                "max_output_tokens": 1024,
            }
        });

        // envia cada pedaço de texto assim que chega
        for await (const chunk of stream) {
            const text = chunk.text;
            if (text) {
                res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
        }
    } catch (error) {
        console.error('[Gemini] Erro no stream:', error.message);
        const errorMessage = `Erro ao contactar o Gemini: ${error.message}`;
        res.write(`data: ${JSON.stringify({ text: errorMessage })}\n\n`);
    }

    // sinal de fim do stream
    res.write('data: [DONE]\n\n');
    res.end();
}
