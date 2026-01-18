const express = require('express');
const { prisma } = require('../db');
const { asyncHandler } = require('../middleware/asyncHandler');

const router = express.Router();

router.get('/summary', asyncHandler(async (req, res) => {
  const counts = await prisma.$queryRaw`
    SELECT status, COUNT(*)::int AS count
    FROM tickets
    GROUP BY status
  `;

  const avgResponse = await prisma.$queryRaw`
    SELECT AVG(EXTRACT(EPOCH FROM (first_comment.created_at - t.created_at)))::float AS avg_seconds
    FROM tickets t
    LEFT JOIN LATERAL (
      SELECT c.created_at
      FROM comments c
      JOIN users u ON u.id = c.author_id
      WHERE c.ticket_id = t.id AND u.role IN ('support', 'admin')
      ORDER BY c.created_at ASC
      LIMIT 1
    ) AS first_comment ON true
  `;

  return res.json({
    counts,
    avg_first_response_seconds: avgResponse[0]?.avg_seconds || null
  });
}));

module.exports = { reportsRouter: router };
