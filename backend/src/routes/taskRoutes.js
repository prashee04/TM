const express = require('express');
const controller = require('../controllers/taskController');
const upload = require('../middleware/upload');

const router = express.Router();
router.get('/', controller.listTasks);
router.post('/', upload.single('linkedFile'), controller.createTask);
router.get('/:id/file', controller.getTaskFile);
router.get('/:id', controller.getTask);
router.put('/:id', upload.single('linkedFile'), controller.updateTask);
router.patch('/:id/status', controller.setTaskStatus);
router.delete('/:id', controller.deleteTask);

module.exports = router;
