const Task = require('../models/Task');
const Project = require('../models/Project');

/**
 * GET /api/tasks
 * List tasks with filters. Admin sees all, members see their tasks.
 */
exports.getTasks = async (req, res) => {
  try {
    const { status, priority, project, assignee } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (project) filter.project = project;
    if (assignee) filter.assignee = assignee;

    // Members can only see tasks from their projects or assigned to them
    if (req.user.role !== 'admin') {
      const userProjects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select('_id');

      const projectIds = userProjects.map((p) => p._id);

      filter.$or = [
        { project: { $in: projectIds } },
        { assignee: req.user._id },
      ];
    }

    const tasks = await Task.find(filter)
      .populate('project', 'name')
      .populate('assignee', 'name email')
      .populate('creator', 'name email')
      .sort({ createdAt: -1 });

    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * POST /api/tasks
 * Create a new task.
 */
exports.createTask = async (req, res) => {
  try {
    const { title, description, project, assignee, priority, dueDate } = req.body;

    // Verify project exists
    const proj = await Project.findById(project);
    if (!proj) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    // Members can only create tasks in their projects
    if (req.user.role !== 'admin') {
      const isMember =
        proj.owner.toString() === req.user._id.toString() ||
        proj.members.some((m) => m.toString() === req.user._id.toString());

      if (!isMember) {
        return res.status(403).json({ message: 'You are not a member of this project.' });
      }
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignee: assignee || null,
      creator: req.user._id,
      priority: priority || 'medium',
      dueDate: dueDate || null,
    });

    await task.populate('project', 'name');
    await task.populate('assignee', 'name email');
    await task.populate('creator', 'name email');

    res.status(201).json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * GET /api/tasks/:id
 * Get single task details.
 */
exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('project', 'name members owner')
      .populate('assignee', 'name email')
      .populate('creator', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * PUT /api/tasks/:id
 * Update task.
 */
exports.updateTask = async (req, res) => {
  try {
    const { title, description, assignee, priority, dueDate, status } = req.body;

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    // Members can only update tasks assigned to them
    if (
      req.user.role !== 'admin' &&
      task.assignee?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'You can only update tasks assigned to you.' });
    }

    // Members can only update status, not reassign or change priority
    if (req.user.role !== 'admin') {
      task.status = status || task.status;
    } else {
      if (title) task.title = title;
      if (description !== undefined) task.description = description;
      if (assignee !== undefined) task.assignee = assignee;
      if (priority) task.priority = priority;
      if (dueDate !== undefined) task.dueDate = dueDate;
      if (status) task.status = status;
    }

    await task.save();

    await task.populate('project', 'name');
    await task.populate('assignee', 'name email');
    await task.populate('creator', 'name email');

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * DELETE /api/tasks/:id
 * Delete task (Admin only).
 */
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    res.json({ message: 'Task deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

/**
 * PATCH /api/tasks/:id/status
 * Quick status update (assignee or admin).
 */
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['todo', 'in-progress', 'done'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    // Check permission
    if (
      req.user.role !== 'admin' &&
      task.assignee?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'You can only update tasks assigned to you.' });
    }

    task.status = status;
    await task.save();

    await task.populate('project', 'name');
    await task.populate('assignee', 'name email');
    await task.populate('creator', 'name email');

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};
