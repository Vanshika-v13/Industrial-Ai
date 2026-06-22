import Settings from '../models/Settings.js';
import User from '../models/User.js';
import QueryHistory from '../models/QueryHistory.js';

export const getSettings = async (_req, res) => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }

  const users = await User.find().select('-password');
  const queryCount = await QueryHistory.countDocuments();

  res.json({
    success: true,
    data: {
      organization: settings.organization,
      divisions: settings.divisions,
      confidentialityTiers: settings.confidentialityTiers,
      integrations: settings.integrations,
      security: {
        ...settings.security.toObject?.() || settings.security,
        aiQueriesProcessed: queryCount,
      },
      auditLogs: settings.auditLogs,
      users: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department,
        isActive: u.isActive,
      })),
    },
  });
};

export const updateSettings = async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});

  const allowed = ['organization', 'divisions', 'confidentialityTiers', 'integrations'];
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) settings[key] = req.body[key];
  });

  await settings.save();
  res.json({ success: true, data: settings });
};

export default { getSettings, updateSettings };
