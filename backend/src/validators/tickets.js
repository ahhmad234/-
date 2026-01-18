const { z } = require('zod');

const priorityEnum = z.enum(['low', 'medium', 'high', 'critical']);
const statusEnum = z.enum(['new', 'in_progress', 'waiting_customer', 'resolved', 'closed']);

const createTicketSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(5),
  category_id: z.string().uuid(),
  priority: priorityEnum
});

const updateTicketSchema = z.object({
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  category_id: z.string().uuid().optional(),
  assignee_id: z.string().uuid().nullable().optional()
});

const commentSchema = z.object({
  body: z.string().min(1),
  is_internal: z.boolean().optional()
});

module.exports = { createTicketSchema, updateTicketSchema, commentSchema, statusEnum, priorityEnum };
