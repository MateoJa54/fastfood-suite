import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { FirebaseModule } from 'src/firebase/firebase.module';

@Module({
  controllers: [OrdersController],
imports: [FirebaseModule], // para inyectar FirebaseService
  providers: [OrdersService],
})
export class OrdersModule {}
