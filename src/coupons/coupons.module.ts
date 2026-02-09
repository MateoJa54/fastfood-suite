import { Module } from '@nestjs/common';
import { CouponsController } from './coupons.controller';
import { CouponsService } from './coupons.service';
import { FirebaseModule } from '../firebase/firebase.module';

@Module({
  imports: [FirebaseModule], // para inyectar FirebaseService
  controllers: [CouponsController],
  providers: [CouponsService],
})
export class CouponsModule {}
