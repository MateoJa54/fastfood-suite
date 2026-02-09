import { Module } from '@nestjs/common';
import { StoresController } from './stores.controller';
import { StoresService } from './stores.service';
import { FirebaseModule } from 'src/firebase/firebase.module';

@Module({
  controllers: [StoresController],
    imports: [FirebaseModule], // para inyectar FirebaseService
  providers: [StoresService],
})
export class StoresModule {}
