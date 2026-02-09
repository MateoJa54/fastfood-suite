import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly firebase: FirebaseService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user;

    if (!user?.uid) throw new ForbiddenException('No autenticado');

    const snap = await this.firebase.db.collection('admins').doc(user.uid).get();
    const data = snap.data();

    if (!snap.exists || !data?.active) {
      throw new ForbiddenException('No autorizado (admin requerido)');
    }

    return true;
  }
}
