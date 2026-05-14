// importa express router e os controllers
import { Router } from 'express';
import {
	getTasks,
	getTaskStats,
	postTask,
	updateTask,
	deleteTask,
	postTaskTag,
	postTaskComment,
	getTaskComments,
	putTaskComment,
	deleteTaskComment
} from '../controllers/taskController.js';
import { checkExists } from '../middlewares/checkExists.js';
import { getTaskById } from '../services/taskServices.js';

// middleware que verifica se a tarefa existe antes de processar a rota
const checkTaskExists = checkExists(getTaskById, 'task', 'Tarefa não encontrada');

// cria o router
const router = Router();

// rotas de tarefas
router.get('/stats', getTaskStats);
router.get('/', getTasks);
router.post('/', postTask);
router.put('/:id', checkTaskExists, updateTask);
router.delete('/:id', checkTaskExists, deleteTask);
// rotas de tags e comentários dentro de tarefas
router.post('/:id/tags', checkTaskExists, postTaskTag);
router.post('/:id/comments', checkTaskExists, postTaskComment);
router.get('/:id/comments', checkTaskExists, getTaskComments);
router.put('/:id/comments/:commentId', checkTaskExists, putTaskComment);
router.delete('/:id/comments/:commentId', checkTaskExists, deleteTaskComment);

export default router;
