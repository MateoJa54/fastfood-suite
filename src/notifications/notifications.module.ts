import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { FirebaseService } from '../firebase/firebase.service';
import { FirebaseModule } from 'src/firebase/firebase.module';

@Module({
imports: [FirebaseModule], // para inyectar FirebaseService
  providers: [NotificationsService, FirebaseService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
