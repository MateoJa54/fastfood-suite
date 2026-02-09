import { Module } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { RewardsController } from './rewards.controller';
import { RewardsService } from './rewards.service';
import { FirebaseModule } from 'src/firebase/firebase.module';

@Module({
    imports: [FirebaseModule], // para inyectar FirebaseService
  controllers: [RewardsController],
  providers: [RewardsService, FirebaseService],
  exports: [RewardsService],
})
export class RewardsModule {}
