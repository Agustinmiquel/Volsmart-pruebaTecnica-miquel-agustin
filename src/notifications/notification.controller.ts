import {
  Controller,
  Get,
  Param,
  UseGuards,
  Request,
  NotFoundException,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { NotificationsService } from './notification.service';
import { OwnershipGuard } from 'src/auth/guards/ownership.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  async findAllForAdmin() {
    return this.notificationsService.findAllForAdmin();
  }

  @Get('my-notifications')
  async findMyNotification(@Request() req) {
    return await this.notificationsService.findMyNotifications(
      req.user.userId,
      req.user.role,
    );
  }

  @Get(':id')
  @UseGuards(OwnershipGuard)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.notificationsService.findOne(id);
  }
}
