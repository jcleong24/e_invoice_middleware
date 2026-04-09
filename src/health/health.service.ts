import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";


// check is the app can reach PostgreSQL at runtime
// returns a simple JSON health payload
@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async getHealth() {
    await this.prisma.$queryRaw`SELECT 1`;

    return {
      status: "ok",
      database: "ok",
      timestamp: new Date().toISOString(),
    };
  }
}
