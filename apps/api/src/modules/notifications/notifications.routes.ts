import { Router } from 'express';
import { prisma } from '../../config/prisma.js';
import { requireAuth } from '../../middleware/auth.js';
import { getUuidParam } from '../../utils/params.js';

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);

notificationsRouter.get('/', async (req, res) => {
  const isStaff = req.user!.userType === 'STAFF';
  const rows = await prisma.notification.findMany({
    where: isStaff
      ? { OR: [{ audience: 'ADMIN' }, { userId: req.user!.userId }] }
      : { userId: req.user!.userId },
    orderBy: { createdAt: 'desc' },
    take: 50
  });
  res.json({ success: true, data: rows });
});

notificationsRouter.patch('/:id/read', async (req, res) => {
  const id = getUuidParam(req, 'id');
  await prisma.notification.updateMany({
    where: {
      id,
      ...(req.user!.userType === 'STAFF'
        ? { OR: [{ audience: 'ADMIN' }, { userId: req.user!.userId }] }
        : { userId: req.user!.userId })
    },
    data: { isRead: true }
  });
  res.json({ success: true, data: { read: true } });
});
