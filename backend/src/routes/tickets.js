const express = require('express');
const { prisma } = require('../db');
const { asyncHandler } = require('../middleware/asyncHandler');
const { createTicketSchema, updateTicketSchema, commentSchema } = require('../validators/tickets');
const { generateTicketNo, updateTicketWithHistory } = require('../services/tickets');

const router = express.Router();

router.post('/', asyncHandler(async (req, res) => {
  if (req.user.role !== 'client') {
    return res.status(403).json({ error: 'Only clients can create tickets' });
  }
  const data = createTicketSchema.parse(req.body);
  const ticketNo = await generateTicketNo(prisma);
  const ticket = await prisma.ticket.create({
    data: {
      ticketNo,
      title: data.title,
      description: data.description,
      priority: data.priority,
      categoryId: data.category_id,
      requesterId: req.user.id
    },
    include: {
      category: true,
      requester: { select: { id: true, email: true, fullName: true, role: true } },
      assignee: { select: { id: true, email: true, fullName: true, role: true } }
    }
  });
  return res.status(201).json(ticket);
}));

router.get('/', asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  const pageSize = Math.min(Math.max(parseInt(req.query.pageSize || '20', 10), 1), 100);
  const where = {};

  if (req.user.role === 'client') {
    where.requesterId = req.user.id;
  }

  if (req.query.status) {
    where.status = req.query.status;
  }
  if (req.query.priority) {
    where.priority = req.query.priority;
  }
  if (req.query.category_id) {
    where.categoryId = req.query.category_id;
  }
  if (req.query.assignee_id) {
    where.assigneeId = req.query.assignee_id;
  }
  if (req.query.search) {
    where.OR = [
      { title: { contains: req.query.search, mode: 'insensitive' } },
      { description: { contains: req.query.search, mode: 'insensitive' } },
      { ticketNo: { contains: req.query.search, mode: 'insensitive' } }
    ];
  }

  const [total, data] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: true,
        requester: { select: { id: true, email: true, fullName: true, role: true } },
        assignee: { select: { id: true, email: true, fullName: true, role: true } }
      }
    })
  ]);

  return res.json({ data, page, pageSize, total });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const ticket = await prisma.ticket.findUnique({
    where: { id: req.params.id },
    include: {
      category: true,
      requester: { select: { id: true, email: true, fullName: true, role: true } },
      assignee: { select: { id: true, email: true, fullName: true, role: true } },
      comments: {
        orderBy: { createdAt: 'asc' },
        include: { author: { select: { id: true, email: true, fullName: true, role: true } } }
      },
      histories: {
        orderBy: { createdAt: 'desc' },
        include: { actor: { select: { id: true, email: true, fullName: true, role: true } } }
      }
    }
  });

  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }
  if (req.user.role === 'client' && ticket.requesterId !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  if (req.user.role === 'client') {
    ticket.comments = ticket.comments.filter((comment) => !comment.isInternal);
  }

  return res.json(ticket);
}));

router.patch('/:id', asyncHandler(async (req, res) => {
  if (!['support', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const data = updateTicketSchema.parse(req.body);
  const update = {};

  if (data.status) {
    update.status = data.status;
    if (['resolved', 'closed'].includes(data.status)) {
      update.closedAt = new Date();
    } else {
      update.closedAt = null;
    }
  }
  if (data.priority) update.priority = data.priority;
  if (Object.prototype.hasOwnProperty.call(data, 'category_id')) update.categoryId = data.category_id;
  if (Object.prototype.hasOwnProperty.call(data, 'assignee_id')) {
    if (data.assignee_id) {
      const assignee = await prisma.user.findUnique({ where: { id: data.assignee_id } });
      if (!assignee || !['support', 'admin'].includes(assignee.role)) {
        return res.status(400).json({ error: 'Assignee must be support or admin' });
      }
    }
    update.assigneeId = data.assignee_id;
  }

  const ticket = await updateTicketWithHistory(prisma, req.params.id, update, req.user.id);
  return res.json(ticket);
}));

router.post('/:id/comments', asyncHandler(async (req, res) => {
  const data = commentSchema.parse(req.body);
  const ticket = await prisma.ticket.findUnique({ where: { id: req.params.id } });
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }
  if (req.user.role === 'client' && ticket.requesterId !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const isInternal = ['support', 'admin'].includes(req.user.role) ? !!data.is_internal : false;

  const comment = await prisma.comment.create({
    data: {
      ticketId: ticket.id,
      authorId: req.user.id,
      body: data.body,
      isInternal
    },
    include: { author: { select: { id: true, email: true, fullName: true, role: true } } }
  });

  return res.status(201).json(comment);
}));

module.exports = { ticketsRouter: router };
