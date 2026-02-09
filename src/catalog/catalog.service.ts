import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { CategoryDto } from './dto/category.dto';
import { GetProductsQueryDto } from './dto/get-products.query';
import { ProductDto } from './dto/product.dto';

type Firestore = FirebaseFirestore.Firestore;

@Injectable()
export class CatalogService {
  private readonly db: Firestore;

  constructor(private readonly firebase: FirebaseService) {
    /**
     * AJUSTE 1-LÍNEA:
     * - Si tu FirebaseService expone Firestore como `this.db`, usa: this.firebase.db
     * - Si expone como `firestore`, usa: this.firebase.firestore
     * - Si expone un getter getFirestore(), usa: this.firebase.getFirestore()
     */
    this.db = (this.firebase as any).db ?? (this.firebase as any).firestore ?? (this.firebase as any).getFirestore?.();
  }

  async getCategories(): Promise<CategoryDto[]> {
    const snap = await this.db
      .collection('categories')
      .orderBy('order', 'asc')
      .get();

    return snap.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        name: String(data.name ?? ''),
        order: Number(data.order ?? 0),
        imageUrl: data.imageUrl ?? null,
      };
    });
  }
async getProductById(id: string): Promise<ProductDto> {
  const doc = await this.db.collection('products').doc(id).get();
  if (!doc.exists) {
    throw new NotFoundException(`Product not found: ${id}`);
  }
  return this.mapProduct(doc.id, doc.data() as any);
}

  async getProducts(query: GetProductsQueryDto): Promise<ProductDto[]> {
    const limit = query.limit ?? 50;

    let ref: FirebaseFirestore.Query = this.db.collection('products').where('isActive', '==', true);

    if (query.categoryId) {
      ref = ref.where('categoryId', '==', query.categoryId);
    }

    // Nota: Firestore NO tiene "contains" case-insensitive. Para Sprint 2 hacemos filtro simple en memoria.
    // Luego (si quieres) en Sprint 5 se mejora con "searchKeywords" o Algolia, pero NO es necesario.
    const snap = await ref.limit(limit).get();

    let items = snap.docs.map((d) => this.mapProduct(d.id, d.data() as any));

    if (query.q && query.q.trim().length > 0) {
      const q = query.q.trim().toLowerCase();
      items = items.filter((p) => (p.name ?? '').toLowerCase().includes(q));
    }

    return items;
  }

  private mapProduct(id: string, data: any): ProductDto {
    return {
      id,
      name: String(data.name ?? ''),
      description: data.description ?? null,
      categoryId: String(data.categoryId ?? ''),
      basePrice: Number(data.basePrice ?? 0),
      imageUrl: data.imageUrl ?? null,
      isCombo: Boolean(data.isCombo ?? false),
      isActive: Boolean(data.isActive ?? true),
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      customization: data.customization
        ? {
            sizes: Array.isArray(data.customization.sizes) ? data.customization.sizes : [],
            addons: Array.isArray(data.customization.addons) ? data.customization.addons : [],
            removables: Array.isArray(data.customization.removables) ? data.customization.removables : [],
          }
        : undefined,
    };
  }
}
