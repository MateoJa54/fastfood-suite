import { Module } from '@nestjs/common';
import { RestaurantController } from './restaurant.controller';
import { RestaurantService } from './restaurant.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { FirebaseService } from '../firebase/firebase.service';
import { FirebaseModule } from 'src/firebase/firebase.module';

@Module({
  imports: [NotificationsModule, FirebaseModule],
  controllers: [RestaurantController],
  providers: [RestaurantService, FirebaseService],
})
export class RestaurantModule {}
