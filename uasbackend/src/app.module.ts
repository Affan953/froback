import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { typeOrmConfig } from './config/typeorm.config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UasModule } from './uas/uas.module';
import { UasService } from './uas/uas.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      useFactory: async () => {
        const { typeOrmConfig } = await import('./config/typeorm.config.js');
        return typeOrmConfig;
      },
    }),
    UasModule,
  ],
  controllers: [AppController], // App-level controllers (optional, biasanya kosong)
  providers: [AppService], // App-level providers (optional, biasanya kosong)
})
export class AppModule {}
