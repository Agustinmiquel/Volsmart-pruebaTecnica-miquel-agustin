import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async findAllForAdmin() {
    return await this.prisma.notification.findMany({
      include: {
        user: { select: { id: true, email: true, role: true } },
      },
    });
  }

  async findOne(id: number) {
    return await this.prisma.notification.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, role: true } },
      },
    });
  }

  async findMyNotifications(userId: number, userRole: Role) {
    const notifications = await this.prisma.notification.findMany({
      where: { userId },
      include: {
        user: { select: { id: true, email: true, role: true } },
      },
    });

    if (userRole !== Role.ADMIN) {
      return notifications.map(({ salary, ...notification }) => notification);
    }

    return notifications;
  }
}
