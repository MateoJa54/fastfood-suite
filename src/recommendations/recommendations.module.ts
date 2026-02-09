import { Module } from '@nestjs/common';
import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';
import { FirebaseService } from '../firebase/firebase.service';
import { FirebaseModule } from 'src/firebase/firebase.module';

@Module({
    imports: [FirebaseModule],
  controllers: [RecommendationsController],
  providers: [RecommendationsService, FirebaseService],
})
export class RecommendationsModule {}
