import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

// starts Nest
// reads the port
// boots the HTTP server
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT ?? 3000);

  await app.listen(port);

  console.log(`Server running at http://localhost:${port}`);
}

void bootstrap();
