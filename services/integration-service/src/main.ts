import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: process.env.CORS_ORIGINS?.split(',') || '*',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    })
  );

  const config = new DocumentBuilder()
    .setTitle('Integration Service API')
    .setDescription('Mock external APIs for development')
    .setVersion('1.0')
    .addTag('products')
    .addTag('orders')
    .addTag('sellers')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.INTEGRATION_SERVICE_PORT || 3005;
  await app.listen(port);

  console.log('');
  console.log('🚀 Integration Service is running');
  console.log(`📡 API: http://localhost:${port}`);
  console.log(`📚 Docs: http://localhost:${port}/api/docs`);
  console.log('');
}

bootstrap();
