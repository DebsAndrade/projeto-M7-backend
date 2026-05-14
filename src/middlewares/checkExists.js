import { notFound, serverError } from '../utils/helpers.js';

/**
 * Cria um middleware que verifica se um recurso existe na base de dados.
 *
 * Em vez de ter 3 ficheiros quase idênticos (checkUserExists, checkTaskExists, checkTagExists),
 * usamos esta função para gerar o middleware com os parâmetros certos.
 *
 * @param {Function} findById    - função do service que busca o recurso pelo ID
 * @param {string}   reqKey      - nome da propriedade em req onde guardar o resultado (ex: 'user', 'task')
 * @param {string}   notFoundMsg - mensagem de erro se o recurso não existir
 *
 * Exemplo de uso:
 *   const checkUserExists = checkExists(getUserById, 'user', 'Utilizador não encontrado')
 *   router.put('/:id', checkUserExists, updateUser)
 */
export function checkExists(findById, reqKey, notFoundMsg) {
    return async (req, res, next) => {
        try {
            const resource = await findById(req.params.id);

            if (!resource) {
                return notFound(res, notFoundMsg);
            }

            // guarda o recurso encontrado no req para o controller usar sem precisar de buscar de novo
            req[reqKey] = resource;
            next();
        } catch (error) {
            console.error(error);
            return serverError(res, `Erro ao validar ${reqKey}`);
        }
    };
}
