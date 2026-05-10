const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const projectController = require('../controllers/projectController');

const router = express.Router();

router.use(auth);

router.get('/', projectController.getProjects);
router.get('/:id', projectController.getProject);

// Admin only routes
router.post(
  '/',
  rbac('admin'),
  [
    body('name').trim().notEmpty().withMessage('Project name is required'),
  ],
  validate,
  projectController.createProject
);

router.put(
  '/:id',
  rbac('admin'),
  [
    body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty'),
  ],
  validate,
  projectController.updateProject
);

router.delete('/:id', rbac('admin'), projectController.deleteProject);

// Member management (Admin only)
router.post(
  '/:id/members',
  rbac('admin'),
  [
    body('userId').notEmpty().withMessage('User ID is required'),
  ],
  validate,
  projectController.addMember
);

router.delete('/:id/members/:userId', rbac('admin'), projectController.removeMember);

module.exports = router;
