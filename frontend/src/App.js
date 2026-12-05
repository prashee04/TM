import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert, AppBar, Avatar, Box, Button, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, IconButton, InputAdornment, Paper, Snackbar,
  Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField,
  Toolbar, Tooltip, Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import './App.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const emptyForm = { title: '', description: '', deadline: '', linkedFile: null, clearFile: false };

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, options);
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Something went wrong. Please try again.');
  }
  return response.status === 204 ? null : response.json();
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function displayStatus(task) {
  const today = localDateString(new Date());
  const deadline = String(task.deadline).slice(0, 10);
  if (today > deadline) return task.status === 'DONE' ? 'Achieved' : 'Failed';
  return task.status === 'DONE' ? 'Done' : 'In Progress';
}

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));
}

function TaskDialog({ open, task, onClose, onSave, saving }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  useEffect(() => {
    if (open) setForm(task ? { title: task.title, description: task.description, deadline: String(task.deadline).slice(0, 10), linkedFile: null, clearFile: false } : { ...emptyForm });
    setErrors({});
  }, [open, task]);

  const update = (name, value) => setForm((current) => ({ ...current, [name]: value }));
  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Enter a task title.';
    if (!form.description.trim()) nextErrors.description = 'Enter a description.';
    if (!form.deadline) nextErrors.deadline = 'Choose a deadline.';
    if (form.linkedFile && form.linkedFile.type !== 'application/pdf') nextErrors.linkedFile = 'Choose a PDF file.';
    setErrors(nextErrors);
    if (!Object.keys(nextErrors).length) onSave(form);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" PaperProps={{ className: 'task-dialog' }}>0
      <Box component="form" onSubmit={submit} noValidate>
        <DialogTitle className="dialog-title">
          <span className="eyebrow">YOUR WORKSPACE</span>
          <Typography variant="h5" component="div" fontWeight={750}>{task ? 'Edit task' : 'Create a task'}</Typography>
          <Typography color="text.secondary" variant="body2">Add the details and set a date to keep things moving.</Typography>
        </DialogTitle>
        <DialogContent className="dialog-content">
          <Stack spacing={2.3} sx={{ pt: 1 }}>
            <TextField autoFocus required label="Task title" placeholder="e.g. Study TypeScript" value={form.title} onChange={(e) => update('title', e.target.value)} error={Boolean(errors.title)} helperText={errors.title} inputProps={{ maxLength: 120 }} />
            <TextField required multiline minRows={3} label="Description" placeholder="What needs to get done?" value={form.description} onChange={(e) => update('description', e.target.value)} error={Boolean(errors.description)} helperText={errors.description} inputProps={{ maxLength: 2000 }} />
            <TextField required type="date" label="Deadline" value={form.deadline} onChange={(e) => update('deadline', e.target.value)} error={Boolean(errors.deadline)} helperText={errors.deadline} InputLabelProps={{ shrink: true }} />
            <Box className="upload-box">
              <input id="task-file" type="file" accept="application/pdf,.pdf" hidden onChange={(e) => setForm((current) => ({ ...current, linkedFile: e.target.files?.[0] || null, clearFile: false }))} />
              <label htmlFor="task-file" className="upload-label">
                <Avatar className="upload-icon"><UploadFileRoundedIcon /></Avatar>
                <span className="upload-copy"><strong>{form.linkedFile?.name || (task?.hasFile && !form.clearFile ? task.fileName : 'Attach a PDF')}</strong><small>Optional · PDF up to 10 MB</small></span>
                <Button component="span" variant="outlined" size="small">Browse</Button>
              </label>
              {task?.hasFile && <Button size="small" color="error" onClick={() => { update('clearFile', true); update('linkedFile', null); }}>Remove current file</Button>}
              {errors.linkedFile && <Typography color="error" variant="caption">{errors.linkedFile}</Typography>}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions className="dialog-actions">
          <Button onClick={onClose} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}</Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

function StatusChip({ task }) {
  const status = displayStatus(task);
  const styles = {
    'In Progress': { bg: '#eef2ff', color: '#5965c9', dot: '#777ee0' },
    Done: { bg: '#e8f6ee', color: '#33875a', dot: '#51aa73' },
    Achieved: { bg: '#e8f6ee', color: '#33875a', dot: '#51aa73' },
    Failed: { bg: '#fff0ed', color: '#c45c4c', dot: '#df7665' },
  }[status];
  return <Chip size="small" label={<span className="status-label"><i style={{ background: styles.dot }} />{status}</span>} sx={{ background: styles.bg, color: styles.color, fontWeight: 650, borderRadius: '8px' }} />;
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState({ open: false, message: '', severity: 'success' });

  const notify = (message, severity = 'success') => setNotice({ open: true, message, severity });
  const loadTasks = useCallback(async () => {
    setLoading(true);
    try { setTasks(await request('/tasks')); }
    catch (error) { notify(error.message, 'error'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadTasks(); }, [loadTasks]);

  const filteredTasks = useMemo(() => tasks.filter((task) => `${task.title} ${task.description}`.toLowerCase().includes(query.trim().toLowerCase())), [tasks, query]);
  const doneCount = tasks.filter((task) => task.status === 'DONE').length;
  const openDialog = (task = null) => { setEditingTask(task); setDialogOpen(true); };

  const saveTask = async (form) => {
    setSaving(true);
    const data = new FormData();
    data.append('title', form.title.trim());
    data.append('description', form.description.trim());
    data.append('deadline', form.deadline);
    if (form.linkedFile) data.append('linkedFile', form.linkedFile);
    if (form.clearFile) data.append('clearFile', 'true');
    try {
      const path = editingTask ? `/tasks/${editingTask._id}` : '/tasks';
      await request(path, { method: editingTask ? 'PUT' : 'POST', body: data });
      setDialogOpen(false);
      notify(editingTask ? 'Task updated.' : 'Task created.');
      await loadTasks();
    } catch (error) { notify(error.message, 'error'); }
    finally { setSaving(false); }
  };

  const markDone = async (task) => {
    try { await request(`/tasks/${task._id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: task.status === 'DONE' ? 'TODO' : 'DONE' }) }); await loadTasks(); notify(task.status === 'DONE' ? 'Task reopened.' : 'Task marked as done.'); }
    catch (error) { notify(error.message, 'error'); }
  };
  const deleteTask = async (task) => {
    if (!window.confirm(`Delete “${task.title}”? This can’t be undone.`)) return;
    try { await request(`/tasks/${task._id}`, { method: 'DELETE' }); setTasks((current) => current.filter((item) => item._id !== task._id)); notify('Task deleted.'); }
    catch (error) { notify(error.message, 'error'); }
  };

  return (
    <Box className="app-shell">
      <AppBar position="static" elevation={0} className="topbar">
        <Toolbar className="toolbar-content">
          <Box className="brand"><Avatar className="brand-mark"><TaskAltRoundedIcon /></Avatar><Typography fontWeight={750}>daymark</Typography></Box>
          <Box className="profile"><Typography variant="body2">My workspace</Typography><Avatar className="profile-avatar">M</Avatar></Box>
        </Toolbar>
      </AppBar>
      <Box component="main" className="main-content">
        <Box className="page-heading">
          <Box><span className="eyebrow">MONDAY, YOUR WAY</span><Typography component="h1" className="page-title">A little progress<br className="mobile-break" /> adds up.</Typography><Typography color="text.secondary" className="page-subtitle">Keep your priorities clear and your momentum going.</Typography></Box>
          <Button variant="contained" size="large" startIcon={<AddRoundedIcon />} onClick={() => openDialog()} className="add-button">Add task</Button>
        </Box>
        <Box className="summary-row">
          <Paper elevation={0} className="summary-card"><span className="summary-icon lavender"><InsertDriveFileOutlinedIcon /></span><Box><Typography className="summary-value">{tasks.length}</Typography><Typography className="summary-label">Total tasks</Typography></Box></Paper>
          <Paper elevation={0} className="summary-card"><span className="summary-icon mint"><CheckCircleRoundedIcon /></span><Box><Typography className="summary-value">{doneCount}</Typography><Typography className="summary-label">Completed</Typography></Box></Paper>
          <Paper elevation={0} className="summary-card"><span className="summary-icon peach"><EventOutlinedIcon /></span><Box><Typography className="summary-value">{tasks.length - doneCount}</Typography><Typography className="summary-label">Still in motion</Typography></Box></Paper>
        </Box>
        <Paper elevation={0} className="tasks-panel">
          <Box className="panel-heading"><Box><Typography variant="h6" fontWeight={750}>Your tasks</Typography><Typography color="text.secondary" variant="body2">The next small step is the one that counts.</Typography></Box><TextField size="small" placeholder="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} className="search-field" InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> }} /></Box>
          <Divider />
          {loading ? <Box className="loading-state"><CircularProgress size={30} /></Box> : filteredTasks.length === 0 ? <Box className="empty-state"><Avatar className="empty-icon"><TaskAltRoundedIcon /></Avatar><Typography variant="h6" fontWeight={700}>{query ? 'No matching tasks' : 'No tasks found'}</Typography><Typography color="text.secondary" variant="body2">{query ? 'Try another search, or clear the search field.' : 'Make space for what matters. Your first task starts here.'}</Typography>{!query && <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openDialog()}>Add your first task</Button>}</Box> : (
            <TableContainer className="table-wrap"><Table aria-label="Task list">
              <TableHead><TableRow><TableCell>Task</TableCell><TableCell>Deadline</TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
              <TableBody>{filteredTasks.map((task) => <TableRow key={task._id} hover>
                <TableCell className="task-cell"><Typography fontWeight={700}>{task.title}</Typography><Typography variant="body2" color="text.secondary" className="task-description">{task.description}</Typography>{task.hasFile && <a className="file-link" href={`${API}/tasks/${task._id}/file?download=true`}><InsertDriveFileOutlinedIcon fontSize="inherit" />{task.fileName || 'Download PDF'}</a>}</TableCell>
                <TableCell><span className="deadline"><EventOutlinedIcon fontSize="small" />{formatDate(task.deadline)}</span></TableCell>
                <TableCell><StatusChip task={task} /></TableCell>
                <TableCell align="right"><Stack direction="row" spacing={0.25} justifyContent="flex-end">
                  {task.status !== 'DONE' && <Tooltip title="Mark as done"><IconButton size="small" color="success" aria-label="Mark as done" onClick={() => markDone(task)}><CheckCircleRoundedIcon fontSize="small" /></IconButton></Tooltip>}
                  {task.hasFile && <Tooltip title="View PDF"><IconButton size="small" aria-label="View file" component="a" href={`${API}/tasks/${task._id}/file`} target="_blank" rel="noreferrer"><InsertDriveFileOutlinedIcon fontSize="small" /></IconButton></Tooltip>}
                  <Tooltip title="Edit"><IconButton size="small" aria-label="Edit task" onClick={() => openDialog(task)}><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Delete"><IconButton size="small" color="error" aria-label="Delete task" onClick={() => deleteTask(task)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
                </Stack></TableCell>
              </TableRow>)}</TableBody>
            </Table></TableContainer>
          )}
          <Box className="panel-footer"><Typography variant="caption" color="text.secondary">Showing {filteredTasks.length} of {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</Typography><Typography variant="caption" color="text.secondary">One thing at a time ✦</Typography></Box>
        </Paper>
        <Typography className="page-footer" variant="caption">A calmer way to get things done.</Typography>
      </Box>
      <TaskDialog open={dialogOpen} task={editingTask} onClose={() => setDialogOpen(false)} onSave={saveTask} saving={saving} />
      <Snackbar open={notice.open} autoHideDuration={4000} onClose={() => setNotice((item) => ({ ...item, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={notice.severity} variant="filled" onClose={() => setNotice((item) => ({ ...item, open: false }))}>{notice.message}</Alert></Snackbar>
    </Box>
  );
}

export default App;
