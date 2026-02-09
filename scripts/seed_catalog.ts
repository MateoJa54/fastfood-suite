/**
 * Seed Catalog (Firestore)
 * Run:
 *  - npm run seed:catalog
 *
 * Requirements:
 *  - backend/.env has FIREBASE_PROJECT_ID + GOOGLE_APPLICATION_CREDENTIALS
 */

import * as admin from 'firebase-admin';
import { readFileSync } from 'fs';
import * as path from 'path';

type CategorySeed = {
  id: string;
  name: string;
  order: number;
  imageUrl?: string;
};

type ProductSeed = {
  id: string;
  name: string;
  description?: string;
  categoryId: string;
  basePrice: number;
  imageUrl?: string;
  isCombo: boolean;
  isActive: boolean;
  tags?: string[];
  customization?: {
    sizes?: Array<{ id: string; name: string; priceDelta: number }>;
    addons?: Array<{ id: string; name: string; price: number }>;
    removables?: Array<{ id: string; name: string }>;
  };
};

function mustEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

function initAdmin() {
  if (admin.apps.length) return admin.app();

  const credPath = mustEnv('GOOGLE_APPLICATION_CREDENTIALS');

  // Permite rutas relativas desde backend/
  const resolved = path.isAbsolute(credPath)
    ? credPath
    : path.resolve(process.cwd(), credPath);

  const serviceAccount = JSON.parse(readFileSync(resolved, 'utf8'));

  return admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: mustEnv('FIREBASE_PROJECT_ID'),
  });
}

const categories: CategorySeed[] = [
  { id: 'combos', name: 'Combos', order: 1 },
  { id: 'chicken', name: 'Pollo', order: 2 },
  { id: 'burgers', name: 'Hamburguesas', order: 3 },
  { id: 'sides', name: 'Acompañamientos', order: 4 },
  { id: 'drinks', name: 'Bebidas', order: 5 },
  { id: 'desserts', name: 'Postres', order: 6 },
];

const products: ProductSeed[] = [
  {
    id: 'combo_krunch',
    name: 'Combo Krunch',
    description: 'Pollo crujiente + papas + bebida',
    categoryId: 'combos',
    basePrice: 6.99,
    isCombo: true,
    isActive: true,
    tags: ['top', 'crunchy'],
    customization: {
      sizes: [
        { id: 'sm', name: 'Pequeño', priceDelta: 0 },
        { id: 'md', name: 'Mediano', priceDelta: 1 },
        { id: 'lg', name: 'Grande', priceDelta: 2 },
      ],
      addons: [
        { id: 'extra_cheese', name: 'Extra queso', price: 0.75 },
        { id: 'extra_sauce', name: 'Salsa extra', price: 0.5 },
        { id: 'extra_fries', name: 'Papas extra', price: 1.25 },
      ],
      removables: [
        { id: 'onion', name: 'Cebolla' },
        { id: 'pickles', name: 'Pepinillos' },
      ],
    },
  },
  {
    id: 'combo_family',
    name: 'Combo Familiar',
    description: 'Ideal para compartir (pollo + papas + bebidas)',
    categoryId: 'combos',
    basePrice: 19.99,
    isCombo: true,
    isActive: true,
    tags: ['family'],
    customization: {
      sizes: [
        { id: 'std', name: 'Estándar', priceDelta: 0 },
        { id: 'xl', name: 'XL', priceDelta: 4 },
      ],
      addons: [
        { id: 'extra_chicken', name: 'Piezas extra', price: 3.5 },
        { id: 'extra_drinks', name: 'Bebidas extra', price: 2.0 },
      ],
    },
  },

  // Pollo
  {
    id: 'chicken_bucket_8',
    name: 'Bucket 8 piezas',
    description: '8 piezas de pollo crujiente',
    categoryId: 'chicken',
    basePrice: 12.99,
    isCombo: false,
    isActive: true,
    tags: ['popular'],
    customization: {
      addons: [
        { id: 'extra_sauce', name: 'Salsa extra', price: 0.5 },
        { id: 'coleslaw', name: 'Ensalada coleslaw', price: 1.25 },
      ],
    },
  },
  {
    id: 'chicken_strips_6',
    name: 'Strips x6',
    description: 'Tiras de pollo (6 unidades)',
    categoryId: 'chicken',
    basePrice: 7.49,
    isCombo: false,
    isActive: true,
  },

  // Hamburguesas
  {
    id: 'burger_classic',
    name: 'Burger Clásica',
    description: 'Carne + queso + vegetales',
    categoryId: 'burgers',
    basePrice: 5.49,
    isCombo: false,
    isActive: true,
    customization: {
      addons: [
        { id: 'extra_cheese', name: 'Extra queso', price: 0.75 },
        { id: 'bacon', name: 'Bacon', price: 1.0 },
      ],
      removables: [
        { id: 'onion', name: 'Cebolla' },
        { id: 'tomato', name: 'Tomate' },
        { id: 'lettuce', name: 'Lechuga' },
      ],
    },
  },
  {
    id: 'burger_spicy',
    name: 'Burger Picante',
    description: 'Salsa picante + queso',
    categoryId: 'burgers',
    basePrice: 5.99,
    isCombo: false,
    isActive: true,
    tags: ['spicy'],
    customization: {
      addons: [{ id: 'extra_sauce', name: 'Salsa extra', price: 0.5 }],
    },
  },

  // Acompañamientos
  {
    id: 'side_fries',
    name: 'Papas fritas',
    description: 'Papas doradas y crujientes',
    categoryId: 'sides',
    basePrice: 2.49,
    isCombo: false,
    isActive: true,
    customization: {
      sizes: [
        { id: 'sm', name: 'Pequeño', priceDelta: 0 },
        { id: 'md', name: 'Mediano', priceDelta: 0.5 },
        { id: 'lg', name: 'Grande', priceDelta: 1.0 },
      ],
      addons: [{ id: 'cheese_dip', name: 'Dip de queso', price: 0.75 }],
    },
  },
  {
    id: 'side_nuggets_10',
    name: 'Nuggets x10',
    description: '10 nuggets + 1 salsa',
    categoryId: 'sides',
    basePrice: 4.99,
    isCombo: false,
    isActive: true,
    customization: {
      addons: [{ id: 'extra_sauce', name: 'Salsa extra', price: 0.5 }],
    },
  },

  // Bebidas
  {
    id: 'drink_cola',
    name: 'Cola',
    description: 'Bebida gaseosa fría',
    categoryId: 'drinks',
    basePrice: 1.75,
    isCombo: false,
    isActive: true,
    customization: {
      sizes: [
        { id: 'sm', name: 'Pequeño', priceDelta: 0 },
        { id: 'md', name: 'Mediano', priceDelta: 0.5 },
        { id: 'lg', name: 'Grande', priceDelta: 1.0 },
      ],
      addons: [{ id: 'ice', name: 'Hielo extra', price: 0.0 }],
    },
  },
  {
    id: 'drink_lemonade',
    name: 'Limonada',
    description: 'Limonada natural',
    categoryId: 'drinks',
    basePrice: 2.25,
    isCombo: false,
    isActive: true,
  },

  // Postres
  {
    id: 'dessert_icecream',
    name: 'Helado',
    description: 'Helado cremoso',
    categoryId: 'desserts',
    basePrice: 1.99,
    isCombo: false,
    isActive: true,
  },
  {
    id: 'dessert_brownie',
    name: 'Brownie',
    description: 'Brownie de chocolate',
    categoryId: 'desserts',
    basePrice: 2.49,
    isCombo: false,
    isActive: true,
  },
];

async function seed() {
  initAdmin();
  const db = admin.firestore();

  console.log('Seeding categories...');
  const catBatch = db.batch();
  for (const c of categories) {
    const ref = db.collection('categories').doc(c.id);
    catBatch.set(ref, {
      name: c.name,
      order: c.order,
      imageUrl: c.imageUrl ?? null,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }
  await catBatch.commit();

  console.log('Seeding products...');
  // Firestore batch tiene límite de 500 writes. Aquí estamos muy por debajo.
  const prodBatch = db.batch();
  for (const p of products) {
    const ref = db.collection('products').doc(p.id);
    prodBatch.set(ref, {
      name: p.name,
      description: p.description ?? null,
      categoryId: p.categoryId,
      basePrice: p.basePrice,
      imageUrl: p.imageUrl ?? null,
      isCombo: p.isCombo,
      isActive: p.isActive,
      tags: p.tags ?? [],
      customization: p.customization ?? null,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }
  await prodBatch.commit();

  console.log('✅ Seed completed!');
  console.log(`Categories: ${categories.length}`);
  console.log(`Products: ${products.length}`);
}

seed().catch((e) => {
  console.error('❌ Seed failed:', e);
  process.exit(1);
});
