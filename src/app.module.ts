import { Module } from '@nestjs/common';
import { FirebaseModule } from './firebase/firebase.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DevicesModule } from './devices/devices.module';
import { HealthModule } from './health/health.module';
import { ConfigModule } from '@nestjs/config';
import { CatalogModule } from './catalog/catalog.module';
import { CouponsModule } from './coupons/coupons.module';
import { StoresModule } from './stores/stores.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { RestaurantModule } from './restaurant/restaurant.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
@Module({
  imports: [FirebaseModule, AuthModule, UsersModule, DevicesModule, HealthModule, RecommendationsModule, RestaurantModule, CatalogModule,CouponsModule, PaymentsModule, OrdersModule, StoresModule, ConfigModule.forRoot({
      isGlobal: true, // <--- Esto hace que el .env esté disponible en toda la app
    }),],
})
export class AppModule {}
