import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors({ origin: true, credentials: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: false }));
  app.useGlobalFilters(new HttpExceptionFilter());
  app.setGlobalPrefix('api', { exclude: ['/', '/styles.css', '/app.js', '/index.html'] });
  app.useStaticAssets(join(process.cwd(), 'public'));

  const cfg = new DocumentBuilder()
    .setTitle('ARPAL Marketplace API')
    .setDescription('PoC backend for ARPAL two-sided marketplace')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const doc = SwaggerModule.createDocument(app, cfg);
  SwaggerModule.setup('api/docs', app, doc);

  const port = Number(process.env.PORT || 3000);
  await app.listen(port);
  console.log('ARPAL running at http://localhost:' + port);
  console.log('Swagger: http://localhost:' + port + '/api/docs');
}
bootstrap();