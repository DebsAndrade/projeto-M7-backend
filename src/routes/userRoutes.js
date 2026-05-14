// importa express router e os controllers
import { Router } from 'express';
import { getUsers, getUserStats, postUser, updateUser, toggleUserActive, deleteUser, getUserTasks } from '../controllers/userController.js';
import { checkExists } from '../middlewares/checkExists.js';
import { getUserById } from '../services/userServices.js';

// middleware que verifica se o utilizador existe antes de processar a rota
const checkUserExists = checkExists(getUserById, 'user', 'Utilizador não encontrado');

// cria o router
const router = Router();

// rotas de utilizadores
router.get('/stats', getUserStats);
router.get('/', getUsers);
router.post('/', postUser);
router.get('/:id/tasks', checkUserExists, getUserTasks);
router.put('/:id', checkUserExists, updateUser);
router.patch('/:id', checkUserExists, toggleUserActive);
router.delete('/:id', checkUserExists, deleteUser);

export default router;
