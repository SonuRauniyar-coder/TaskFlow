const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const taskController = require('../controllers/taskController');

const router = express.Router();

router.use(auth);

router.get('/', taskController.getTasks);
router.get('/:id', taskController.getTask);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('project').notEmpty().withMessage('Project is required'),
  ],
  validate,
  taskController.createTask
);

router.put(
  '/:id',
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  ],
  validate,
  taskController.updateTask
);

router.delete('/:id', rbac('admin'), taskController.deleteTask);

router.patch(
  '/:id/status',
  [
    body('status')
      .isIn(['todo', 'in-progress', 'done'])
      .withMessage('Status must be todo, in-progress, or done'),
  ],
  validate,
  taskController.updateStatus
);

module.exports = router;
