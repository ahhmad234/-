const { z } = require('zod');

const updateRoleSchema = z.object({
  role: z.enum(['client', 'support', 'admin'])
});

module.exports = { updateRoleSchema };
