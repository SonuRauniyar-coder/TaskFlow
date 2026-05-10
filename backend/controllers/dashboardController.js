const Task = require('../models/Task');
const Project = require('../models/Project');

/**
 * GET /api/dashboard/stats
 * Get aggregated dashboard statistics.
 * Admin sees all data, members see only their own.
 */
exports.getStats = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    let taskFilter = {};
    let projectFilter = {};

    if (!isAdmin) {
      // Get user's projects
      const userProjects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select('_id');
      const projectIds = userProjects.map((p) => p._id);

      taskFilter = {
        $or: [
          { project: { $in: projectIds } },
          { assignee: req.user._id },
        ],
      };
      projectFilter = { _id: { $in: projectIds } };
    }

    // Total counts
    const totalProjects = await Project.countDocuments(projectFilter);
    const totalTasks = await Task.countDocuments(taskFilter);

    // Task status breakdown
    const statusBreakdown = await Task.aggregate([
      { $match: taskFilter.$or ? { $or: taskFilter.$or } : {} },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const statusCounts = { todo: 0, 'in-progress': 0, done: 0 };
    statusBreakdown.forEach((s) => {
      statusCounts[s._id] = s.count;
    });

    // Priority breakdown
    const priorityBreakdown = await Task.aggregate([
      { $match: taskFilter.$or ? { $or: taskFilter.$or } : {} },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    const priorityCounts = { low: 0, medium: 0, high: 0 };
    priorityBreakdown.forEach((p) => {
      priorityCounts[p._id] = p.count;
    });

    // Overdue tasks (due date passed and not done)
    const now = new Date();
    const overdueFilter = {
      ...taskFilter,
      dueDate: { $lt: now },
      status: { $ne: 'done' },
    };
    if (taskFilter.$or) {
      overdueFilter.$or = taskFilter.$or;
      delete overdueFilter.$or; // Need to restructure
    }

    let overdueQuery = {
      dueDate: { $lt: now },
      status: { $ne: 'done' },
    };
    if (!isAdmin) {
      const userProjects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select('_id');
      const projectIds = userProjects.map((p) => p._id);
      overdueQuery.$or = [
        { project: { $in: projectIds } },
        { assignee: req.user._id },
      ];
    }

    const overdueTasks = await Task.find(overdueQuery)
      .populate('project', 'name')
      .populate('assignee', 'name email')
      .sort({ dueDate: 1 })
      .limit(10);

    const overdueCount = await Task.countDocuments(overdueQuery);

    // Recent tasks
    const recentTasks = await Task.find(taskFilter.$or ? { $or: taskFilter.$or } : {})
      .populate('project', 'name')
      .populate('assignee', 'name email')
      .sort({ updatedAt: -1 })
      .limit(5);

    // Members count (admin only)
    let totalMembers = 0;
    if (isAdmin) {
      const User = require('../models/User');
      totalMembers = await User.countDocuments();
    }

    res.json({
      totalProjects,
      totalTasks,
      totalMembers,
      statusCounts,
      priorityCounts,
      overdueCount,
      overdueTasks,
      recentTasks,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};
