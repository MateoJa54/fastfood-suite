import { Injectable, BadRequestException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

type RecItem = {
  productId: string;
  reason: string;
};

@Injectable()
export class RecommendationsService {
  constructor(private readonly firebase: FirebaseService) {}

  async getForUser(userId: string) {
    if (!userId) throw new BadRequestException('No autenticado');

    const db = this.firebase.db;

    // 1) Últimas órdenes del usuario (máx 10)
const ordersSnap = await db
  .collection('orders')
  .where('userId', '==', userId)
  .limit(10)
  .get();

    const counts = new Map<string, number>();
    const lastBought = new Set<string>();

    for (const d of ordersSnap.docs) {
      const o = d.data() as any;
      const items = Array.isArray(o.items) ? o.items : [];
      for (const it of items) {
        const pid = String(it.productId ?? '').trim();
        if (!pid) continue;
        lastBought.add(pid);
        counts.set(pid, (counts.get(pid) ?? 0) + Number(it.qty ?? 1));
      }
    }

    const basedOn: string[] = [];
    const recs: RecItem[] = [];

    // 2) Recomendaciones por historial (top repetidos)
    if (counts.size > 0) {
      basedOn.push('history');
      const top = [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([productId]) => productId);

      for (const pid of top) {
        recs.push({ productId: pid, reason: 'Lo compras seguido' });
      }

      // 3) Complementos por reglas (creativo)
      basedOn.push('rules');
      const complements = await this.getComplementsFromHistory(lastBought);

      for (const c of complements) {
        if (recs.find((r) => r.productId === c.productId)) continue;
        recs.push(c);
      }
    }

    // 4) Fallback trending
    if (recs.length < 5) {
      basedOn.push('top_sellers');
      const missing = 5 - recs.length;
      const trending = await this.getTrendingProducts(missing, new Set(recs.map(r => r.productId)));
      recs.push(...trending);
    }

    return {
      basedOn,
      items: recs.slice(0, 5),
    };
  }

  private async getComplementsFromHistory(lastBought: Set<string>): Promise<RecItem[]> {
    const rules: Array<{ when: (p: string) => boolean; suggest: string; reason: string }> = [
      { when: (p) => p.includes('burger'), suggest: 'papas_med', reason: 'Combina perfecto con tu burger' },
      { when: (p) => p.includes('burger'), suggest: 'drink_cola', reason: 'Un combo ideal con bebida' },
      { when: (p) => p.includes('combo'),  suggest: 'dessert_helado', reason: 'Cierra tu combo con un postre' },
      { when: (p) => p.includes('pollo'),  suggest: 'salsa_bbq', reason: 'Mejora tu pollo con salsa' },
    ];

    const out: RecItem[] = [];
    for (const bought of lastBought) {
      for (const r of rules) {
        if (r.when(bought)) out.push({ productId: r.suggest, reason: r.reason });
      }
    }
    // sin duplicados
    const seen = new Set<string>();
    return out.filter((x) => (seen.has(x.productId) ? false : (seen.add(x.productId), true)));
  }

  private async getTrendingProducts(limit: number, exclude: Set<string>): Promise<RecItem[]> {
    const db = this.firebase.db;

    // Opción A: tag "top"
    const snap = await db
      .collection('products')
      .where('isActive', '==', true)
      .limit(50)
      .get();

    const all = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as any) }))
      .filter((p) => !exclude.has(p.id));

    // prioriza tags top si existen
    const top = all.filter((p) => Array.isArray(p.tags) && p.tags.includes('top'));
    const pool = top.length > 0 ? top : all;

    return pool.slice(0, limit).map((p) => ({
      productId: p.id,
      reason: 'Tendencia del día',
    }));
  }
}
