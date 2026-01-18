function formatTicketNo(year, counter) {
  return `HD-${year}-${String(counter).padStart(6, '0')}`;
}

async function generateTicketNo(prisma) {
  const year = new Date().getFullYear();
  const sequence = await prisma.ticketSequence.upsert({
    where: { year },
    create: { year, counter: 1 },
    update: { counter: { increment: 1 } }
  });
  return formatTicketNo(year, sequence.counter);
}

async function updateTicketWithHistory(prisma, ticketId, data, actorId) {
  const existing = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!existing) {
    const error = new Error('Ticket not found');
    error.status = 404;
    throw error;
  }

  const changes = [];
  const fields = ['status', 'priority', 'categoryId', 'assigneeId', 'closedAt'];

  for (const field of fields) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      const oldValue = existing[field] === null || existing[field] === undefined ? null : String(existing[field]);
      const newValue = data[field] === null || data[field] === undefined ? null : String(data[field]);
      if (oldValue !== newValue) {
        changes.push({
          fieldName: field === 'categoryId' ? 'category_id' : field === 'assigneeId' ? 'assignee_id' : field,
          oldValue,
          newValue
        });
      }
    }
  }

  const updated = await prisma.ticket.update({
    where: { id: ticketId },
    data
  });

  if (changes.length > 0) {
    await prisma.ticketHistory.createMany({
      data: changes.map((change) => ({
        ticketId,
        actorId,
        fieldName: change.fieldName,
        oldValue: change.oldValue,
        newValue: change.newValue
      }))
    });
  }

  return updated;
}

module.exports = { generateTicketNo, updateTicketWithHistory };
