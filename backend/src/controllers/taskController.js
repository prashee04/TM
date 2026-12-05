const taskService = require('../services/taskService');

const asyncHandler = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

const listTasks = asyncHandler(async (_req, res) => res.json(await taskService.listTasks()));
const getTask = asyncHandler(async (req, res) => res.json(await taskService.getTaskSummary(req.params.id)));
const createTask = asyncHandler(async (req, res) => res.status(201).json(await taskService.createTask(req.body, req.file)));
const updateTask = asyncHandler(async (req, res) => res.json(await taskService.updateTask(req.params.id, req.body, req.file)));
const setTaskStatus = asyncHandler(async (req, res) => res.json(await taskService.setTaskStatus(req.params.id, req.body.status)));
const deleteTask = asyncHandler(async (req, res) => { await taskService.deleteTask(req.params.id); res.status(204).end(); });
const getTaskFile = asyncHandler(async (req, res) => {
  const file = await taskService.getTaskFile(req.params.id);
  res.set({ 'Content-Type': file.contentType || 'application/pdf', 'Content-Disposition': `${req.query.download === 'true' ? 'attachment' : 'inline'}; filename="${encodeURIComponent(file.fileName || 'task.pdf')}"`, 'Content-Length': file.data.length });
  res.send(file.data);
});

module.exports = { listTasks, getTask, createTask, updateTask, setTaskStatus, deleteTask, getTaskFile };
