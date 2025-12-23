import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UasService } from './uas.service';
// import { UasController } from './uas.controller';
import { Uas } from './uas.entity';
import { UasController } from './uas.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Uas])],
  controllers: [UasController],
  providers: [UasService],
})
export class UasModule {}
