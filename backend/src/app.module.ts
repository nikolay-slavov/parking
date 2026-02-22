import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // 1. Load the .env file and make it globally available
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // 2. Configure TypeORM to connect to PostgreSQL using the .env variable
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        autoLoadEntities: true,
        // synchronize: true is great for local dev. It automatically updates
        // your database tables when you change your TypeScript code!
        // (Note: Never use synchronize: true in production)
        synchronize: true,
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
