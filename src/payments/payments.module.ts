import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { FirebaseService } from '../firebase/firebase.service';
import { FirebaseModule } from 'src/firebase/firebase.module';
import { RewardsModule } from 'src/rewards/rewards.module';
import { RewardsService } from 'src/rewards/rewards.service';

@Module({
    imports: [FirebaseModule, RewardsModule], // para inyectar FirebaseService y RewardsService
  controllers: [PaymentsController],
  providers: [PaymentsService, FirebaseService, RewardsService],
})
export class PaymentsModule {}
