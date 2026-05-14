// importa express router e os controllers
import { Router } from 'express';
import { getTags, postTag, deleteTag, getTagTasks } from '../controllers/tagController.js';
import { checkExists } from '../middlewares/checkExists.js';
import { getTagById } from '../services/tagServices.js';

// middleware que verifica se a tag existe antes de processar a rota
const checkTagExists = checkExists(getTagById, 'tag', 'Tag não encontrada');

// cria o router
const router = Router();

// rotas de tags
router.get('/', getTags);
router.post('/', postTag);
router.delete('/:id', checkTagExists, deleteTag);
router.get('/:id/tasks', checkTagExists, getTagTasks);

export default router;
