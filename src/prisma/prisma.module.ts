import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";


// for now keeps it simple
@Global() // can remove global scope if want stricter imports
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
