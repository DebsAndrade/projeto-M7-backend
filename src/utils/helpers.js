// Valida se o email tem formato básico (deve ser texto e conter '@' e '.')
export function isValidEmail(email) {
    return typeof email === 'string' && email.includes('@') && email.includes('.');
}

// Converte um ID (que chega como string na URL) para número inteiro.
// Retorna null se o valor não for um número válido.
// Exemplo: parseId('42') → 42 | parseId('abc') → null
export function parseId(id) {
    const num = Number.parseInt(id, 10);
    return Number.isNaN(num) ? null : num;
}

// Resposta 404 - Recurso não encontrado
export function notFound(res, message) {
    return res.status(404).json({ error: message });
}

// Resposta 500 - Erro interno do servidor
export function serverError(res, message) {
    return res.status(500).json({ error: message });
}
