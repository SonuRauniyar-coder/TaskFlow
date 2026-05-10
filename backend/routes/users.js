const express = require('express');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const userController = require('../controllers/userController');

const router = express.Router();

router.use(auth);
router.use(rbac('admin'));

router.get('/', userController.getUsers);
router.patch('/:id/role', userController.updateRole);

module.exports = router;
