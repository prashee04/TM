const Task = require('../models/Task');

const fileSummary = (task) => {
  const value = task.toObject ? task.toObject() : task;
  if (value.linkedFile) {
    value.hasFile = Boolean(value.linkedFile.data);
    value.fileName = value.linkedFile.fileName || null;
    delete value.linkedFile;
  } else {
    value.hasFile = false;
    value.fileName = null;
  }
  return value;
};

async function listTasks() {
  const tasks = await Task.find().sort({ deadline: 1, createdOn: -1 });
  return tasks.map(fileSummary);
}

async function getTask(id) {
  const task = await Task.findById(id);
  if (!task) throw Object.assign(new Error('Task not found.'), { status: 404 });
  return task;
}

async function getTaskSummary(id) {
  return fileSummary(await getTask(id));
}

function parseTaskFields(body) {
  const { title, description, deadline, status } = body;
  if (!String(title || '').trim()) throw Object.assign(new Error('Title is required.'), { status: 400 });
  if (!String(description || '').trim()) throw Object.assign(new Error('Description is required.'), { status: 400 });
  const date = new Date(deadline);
  if (!deadline || Number.isNaN(date.getTime())) throw Object.assign(new Error('A valid deadline is required.'), { status: 400 });
  if (status && !['TODO', 'DONE'].includes(status)) throw Object.assign(new Error('Status must be TODO or DONE.'), { status: 400 });
  return { title: title.trim(), description: description.trim(), deadline: date, ...(status ? { status } : {}) };
}

async function createTask(body, file) {
  const fields = parseTaskFields(body);
  const task = await Task.create({ ...fields, ...(file ? { linkedFile: { data: file.buffer, contentType: file.mimetype, fileName: file.originalname } } : {}) });
  return fileSummary(task);
}

async function updateTask(id, body, file) {
  const task = await getTask(id);
  Object.assign(task, parseTaskFields(body));
  if (file) task.linkedFile = { data: file.buffer, contentType: file.mimetype, fileName: file.originalname };
  if (body.clearFile === 'true') task.linkedFile = undefined;
  await task.save();
  return fileSummary(task);
}

async function setTaskStatus(id, status) {
  if (!['TODO', 'DONE'].includes(status)) throw Object.assign(new Error('Status must be TODO or DONE.'), { status: 400 });
  const task = await getTask(id);
  task.status = status;
  await task.save();
  return fileSummary(task);
}

async function deleteTask(id) {
  const task = await Task.findByIdAndDelete(id);
  if (!task) throw Object.assign(new Error('Task not found.'), { status: 404 });
}

async function getTaskFile(id) {
  const task = await getTask(id);
  if (!task.linkedFile?.data) throw Object.assign(new Error('This task has no attached file.'), { status: 404 });
  return task.linkedFile;
}

module.exports = { listTasks, getTask, getTaskSummary, createTask, updateTask, setTaskStatus, deleteTask, getTaskFile };
