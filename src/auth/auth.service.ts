import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { notifications } from 'src/prisma/seeders/notification.seeder';
import { userList } from 'src/prisma/seeders/users.seeder';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async onModuleInit() {
    console.log('Cargando seeders de usuarios...');
    await this.seedUsers();
    console.log('Cargando seeders de notificaciones...');
    await this.seedNotifications();
  }

  private async seedUsers() {
    const saltRounds = 10;
    for (const user of userList) {
      const hashedPassword = await bcrypt.hash(user.password, saltRounds);
      await this.prisma.user.upsert({
        where: { email: user.email },
        update: {},
        create: {
          email: user.email,
          password: hashedPassword,
          role: user.email.includes('admin@') ? Role.ADMIN : Role.USER,
        },
      });
    }
    console.log('Usuarios cargados correctamente.');
  }

  private async seedNotifications() {
    for (const notificacion of notifications) {
      await this.prisma.notification.upsert({
        where: { id: notificacion.id },
        update: {},
        create: {
          name: notificacion.name,
          description: notificacion.description,
          salary: notificacion.salary,
          userId: notificacion.userId,
        },
      });
    }
    console.log('Notificaciones cargadas correctamente.');
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      return null;
    }

    const verifyPassword = await bcrypt.compare(password, user.password);
    if (verifyPassword) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    if (!user) {
      return null;
    }

    const payload = { email: user.email, sub: user.id, role: user.role };
    const token = await this.jwtService.signAsync(payload);

    return {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }
}
