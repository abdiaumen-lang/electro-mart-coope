import Database from "better-sqlite3";
import { randomUUID } from "crypto";

import { getDatabasePath } from "@/lib/env";
import type { Commune, OrderStatus, Product, Wilaya } from "@/lib/types";

type DbSingleton = {
  db: Database.Database;
};

function ensureSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS communes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wilaya_code INTEGER NOT NULL,
      name_en TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      zip_code TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY(wilaya_code) REFERENCES wilayas(code)
    );

    CREATE INDEX IF NOT EXISTS idx_communes_wilaya_code ON communes(wilaya_code);
    CREATE INDEX IF NOT EXISTS idx_communes_active ON communes(is_active);
    CREATE UNIQUE INDEX IF NOT EXISTS uq_communes_wilaya_zip ON communes(wilaya_code, zip_code);
  `);

  const hasProducts =
    (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'products'").get() as
      | { name: string }
      | undefined) != null;

  if (hasProducts) {
    const productColumns = db.prepare("PRAGMA table_info(products)").all() as Array<{ name: string }>;
    const columnNames = new Set(productColumns.map(c => c.name));

    if (!columnNames.has("title_fr")) db.exec("ALTER TABLE products ADD COLUMN title_fr TEXT");
    if (!columnNames.has("title_ar")) db.exec("ALTER TABLE products ADD COLUMN title_ar TEXT");
    if (!columnNames.has("description_fr")) db.exec("ALTER TABLE products ADD COLUMN description_fr TEXT");
    if (!columnNames.has("description_ar")) db.exec("ALTER TABLE products ADD COLUMN description_ar TEXT");

    db.exec("UPDATE products SET title_fr = COALESCE(title_fr, title) WHERE title_fr IS NULL");
    db.exec("UPDATE products SET title_ar = COALESCE(title_ar, title) WHERE title_ar IS NULL");
    db.exec("UPDATE products SET description_fr = COALESCE(description_fr, description) WHERE description_fr IS NULL");
    db.exec("UPDATE products SET description_ar = COALESCE(description_ar, description) WHERE description_ar IS NULL");
  }

  const count = (db.prepare("SELECT COUNT(*) AS c FROM communes").get() as { c: number } | undefined)?.c ?? 0;
  if (count > 0) return;

  const seed = [
    { wilaya_code: 16, name_en: "Alger Centre", name_ar: "الجزائر الوسطى", zip_code: "16001", is_active: 1 },
    { wilaya_code: 16, name_en: "Sidi M'Hamed", name_ar: "سيدي امحمد", zip_code: "16002", is_active: 1 },
    { wilaya_code: 16, name_en: "El Madania", name_ar: "المدنية", zip_code: "16003", is_active: 0 },
    { wilaya_code: 16, name_en: "Belouizdad", name_ar: "بلوزداد", zip_code: "16004", is_active: 1 },
    { wilaya_code: 16, name_en: "Bab El Oued", name_ar: "باب الواد", zip_code: "16005", is_active: 1 },
    { wilaya_code: 16, name_en: "Casbah", name_ar: "القصبة", zip_code: "16006", is_active: 1 },
  ] as const;

  const insert = db.prepare(
    "INSERT OR IGNORE INTO communes (wilaya_code, name_en, name_ar, zip_code, is_active) VALUES (?, ?, ?, ?, ?)",
  );
  const tx = db.transaction(() => {
    for (const c of seed) insert.run(c.wilaya_code, c.name_en, c.name_ar, c.zip_code, c.is_active);
  });
  tx();
}

function getSingleton(): DbSingleton {
  const anyGlobal = globalThis as typeof globalThis & { __electromartDb?: DbSingleton };
  if (!anyGlobal.__electromartDb) {
    const db = new Database(getDatabasePath());
    ensureSchema(db);
    anyGlobal.__electromartDb = { db };
  }
  return anyGlobal.__electromartDb;
}

export function getDb() {
  return getSingleton().db;
}

export function listProducts(params?: { q?: string; category?: string; limit?: number }) {
  const db = getDb();
  const q = params?.q?.trim();
  const category = params?.category?.trim();
  const limit = Math.min(Math.max(params?.limit ?? 50, 1), 200);

  const where: string[] = [];
  const bindings: Record<string, unknown> = {};

  if (q) {
    where.push(
      "(title LIKE @q OR title_fr LIKE @q OR title_ar LIKE @q OR description LIKE @q OR description_fr LIKE @q OR description_ar LIKE @q OR category LIKE @q)",
    );
    bindings.q = `%${q}%`;
  }

  if (category) {
    where.push("category = @category");
    bindings.category = category;
  }

  const sql = `SELECT id, title, description, title_fr, title_ar, description_fr, description_ar, price, discount_price, image, category
    FROM products
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY id DESC
    LIMIT @limit`;

  const stmt = db.prepare(sql);
  return stmt.all({ ...bindings, limit }) as Product[];
}

export function getProductById(id: number) {
  const db = getDb();
  const stmt = db.prepare(
    "SELECT id, title, description, title_fr, title_ar, description_fr, description_ar, price, discount_price, image, category FROM products WHERE id = ?",
  );
  return (stmt.get(id) as Product | undefined) ?? null;
}

export function listCategories() {
  const db = getDb();
  const stmt = db.prepare("SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category ASC");
  const rows = stmt.all() as Array<{ category: string }>;
  return rows.map(r => r.category);
}

export function listCategoryCounts() {
  const db = getDb();
  const stmt = db.prepare(
    "SELECT category, COUNT(*) AS count FROM products WHERE category IS NOT NULL GROUP BY category ORDER BY category ASC",
  );
  return stmt.all() as Array<{ category: string; count: number }>;
}

export function listWilayas() {
  const db = getDb();
  const stmt = db.prepare(
    "SELECT code, name, shipping_cost, estimated_time, is_active FROM wilayas WHERE is_active = 1 ORDER BY code ASC",
  );
  return stmt.all() as Wilaya[];
}

export function getWilayaByCode(code: number) {
  const db = getDb();
  const stmt = db.prepare(
    "SELECT code, name, shipping_cost, estimated_time, is_active FROM wilayas WHERE code = ?",
  );
  return (stmt.get(code) as Wilaya | undefined) ?? null;
}

export function listCommunes(params: {
  wilayaCode: number;
  q?: string;
  showActive?: boolean;
  showInactive?: boolean;
  limit?: number;
  offset?: number;
}) {
  const db = getDb();
  const q = params.q?.trim();
  const limit = Math.min(Math.max(params.limit ?? 50, 1), 200);
  const offset = Math.max(params.offset ?? 0, 0);

  const where: string[] = ["wilaya_code = @wilayaCode"];
  const bindings: Record<string, unknown> = { wilayaCode: params.wilayaCode };

  const showActive = params.showActive ?? true;
  const showInactive = params.showInactive ?? true;
  if (!showActive && !showInactive) {
    where.push("1 = 0");
  } else if (showActive && !showInactive) {
    where.push("is_active = 1");
  } else if (!showActive && showInactive) {
    where.push("is_active = 0");
  }

  if (q) {
    where.push("(name_en LIKE @q OR name_ar LIKE @q OR zip_code LIKE @q)");
    bindings.q = `%${q}%`;
  }

  const rows = db
    .prepare(
      `SELECT id, wilaya_code, name_en, name_ar, zip_code, is_active
       FROM communes
       WHERE ${where.join(" AND ")}
       ORDER BY id ASC
       LIMIT @limit OFFSET @offset`,
    )
    .all({ ...bindings, limit, offset }) as Commune[];

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS c FROM communes WHERE ${where.join(" AND ")}`)
    .get({ ...bindings }) as { c: number } | undefined;

  const total = totalRow?.c ?? 0;
  return { rows, total };
}

export function getCommuneStats(wilayaCode: number) {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) AS inactive
       FROM communes
       WHERE wilaya_code = ?`,
    )
    .get(wilayaCode) as { total: number; active: number; inactive: number } | undefined;

  return {
    total: row?.total ?? 0,
    active: row?.active ?? 0,
    inactive: row?.inactive ?? 0,
  };
}

export function updateCommuneActive(id: number, isActive: boolean) {
  const db = getDb();
  const res = db
    .prepare("UPDATE communes SET is_active = ? WHERE id = ?")
    .run(isActive ? 1 : 0, id);
  return res.changes > 0;
}

export function createOrder(input: {
  customerName: string;
  phone: string;
  wilayaCode: number;
  commune: string;
  items: Array<{ productId: number; quantity: number }>;
}) {
  const db = getDb();

  if (!input.customerName.trim()) throw new Error("CUSTOMER_NAME_REQUIRED");
  if (!input.phone.trim()) throw new Error("PHONE_REQUIRED");
  if (!Number.isFinite(input.wilayaCode)) throw new Error("WILAYA_REQUIRED");
  if (!input.commune.trim()) throw new Error("COMMUNE_REQUIRED");
  if (!input.items.length) throw new Error("ITEMS_REQUIRED");

  const wilaya = getWilayaByCode(input.wilayaCode);
  if (!wilaya || wilaya.is_active !== 1) throw new Error("WILAYA_INVALID");

  const getProductStmt = db.prepare(
    "SELECT id, title, description, title_fr, title_ar, description_fr, description_ar, price, discount_price, image, category FROM products WHERE id = ?",
  );

  const computedItems = input.items.map(i => {
    const product = getProductStmt.get(i.productId) as Product | undefined;
    if (!product) throw new Error("PRODUCT_NOT_FOUND");
    const quantity = Math.max(1, Math.floor(i.quantity));
    const unit = product.discount_price ?? product.price;
    return { product, quantity, unit };
  });

  const itemsTotal = computedItems.reduce((sum, i) => sum + i.unit * i.quantity, 0);
  const shipping = wilaya.shipping_cost ?? 0;
  const total = itemsTotal + shipping;

  const id = `ORD-${randomUUID().slice(0, 8).toUpperCase()}`;

  const tx = db.transaction(() => {
    db.prepare(
      "INSERT INTO orders (id, customer_name, phone, wilaya_code, commune, total_amount, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ).run(id, input.customerName.trim(), input.phone.trim(), input.wilayaCode, input.commune.trim(), total, "PENDING");

    const insertItemStmt = db.prepare(
      "INSERT INTO order_items (order_id, product_id, quantity, price_at_time) VALUES (?, ?, ?, ?)",
    );

    for (const i of computedItems) {
      insertItemStmt.run(id, i.product.id, i.quantity, i.unit);
    }
  });

  tx();

  return {
    id,
    total,
    itemsTotal,
    shipping,
    estimatedTime: wilaya.estimated_time,
  };
}

export function listOrders(params?: { q?: string; wilayaCode?: number; status?: OrderStatus; limit?: number }) {
  const db = getDb();
  const q = params?.q?.trim();
  const limit = Math.min(Math.max(params?.limit ?? 100, 1), 500);

  const where: string[] = [];
  const bindings: Record<string, unknown> = {};

  if (q) {
    where.push("(o.id LIKE @q OR o.customer_name LIKE @q OR o.phone LIKE @q)");
    bindings.q = `%${q}%`;
  }

  if (params?.wilayaCode) {
    where.push("o.wilaya_code = @wilayaCode");
    bindings.wilayaCode = params.wilayaCode;
  }

  if (params?.status) {
    where.push("o.status = @status");
    bindings.status = params.status;
  }

  const sql = `
    SELECT
      o.id,
      o.customer_name,
      o.phone,
      o.wilaya_code,
      o.commune,
      o.total_amount,
      o.status,
      o.created_at,
      w.name AS wilaya_name,
      COUNT(oi.id) AS items_count
    FROM orders o
    LEFT JOIN wilayas w ON w.code = o.wilaya_code
    LEFT JOIN order_items oi ON oi.order_id = o.id
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    GROUP BY o.id
    ORDER BY o.created_at DESC
    LIMIT @limit
  `;

  const stmt = db.prepare(sql);
  return stmt.all({ ...bindings, limit }) as Array<{
    id: string;
    customer_name: string;
    phone: string;
    wilaya_code: number | null;
    commune: string | null;
    total_amount: number;
    status: OrderStatus;
    created_at: string;
    wilaya_name: string | null;
    items_count: number;
  }>;
}

export function getOrderById(id: string) {
  const db = getDb();
  const order = db
    .prepare(
      `SELECT
        o.id,
        o.customer_name,
        o.phone,
        o.wilaya_code,
        o.commune,
        o.total_amount,
        o.status,
        o.created_at,
        w.name AS wilaya_name,
        w.shipping_cost AS shipping_cost,
        w.estimated_time AS estimated_time
      FROM orders o
      LEFT JOIN wilayas w ON w.code = o.wilaya_code
      WHERE o.id = ?`,
    )
    .get(id) as
    | (Record<string, unknown> & {
      id: string;
      customer_name: string;
      phone: string;
      wilaya_code: number | null;
      commune: string | null;
      total_amount: number;
      status: OrderStatus;
      created_at: string;
      wilaya_name: string | null;
      shipping_cost: number | null;
      estimated_time: string | null;
    })
    | undefined;

  if (!order) return null;

  const items = db
    .prepare(
      `SELECT
        oi.id,
        oi.order_id,
        oi.product_id,
        oi.quantity,
        oi.price_at_time,
        p.title AS product_title,
        p.title_fr AS product_title_fr,
        p.title_ar AS product_title_ar,
        p.image AS product_image
      FROM order_items oi
      LEFT JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ?
      ORDER BY oi.id ASC`,
    )
    .all(id) as Array<{
      id: number;
      order_id: string;
      product_id: number;
      quantity: number;
      price_at_time: number;
      product_title: string | null;
      product_title_fr: string | null;
      product_title_ar: string | null;
      product_image: string | null;
    }>;

  return { order, items };
}

export function updateOrderStatus(orderId: string, status: OrderStatus) {
  const db = getDb();
  const result = db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, orderId);
  return result.changes > 0;
}

export function createProduct(input: {
  title: string;
  title_fr?: string | null;
  title_ar?: string | null;
  description?: string | null;
  description_fr?: string | null;
  description_ar?: string | null;
  price: number;
  discount_price?: number | null;
  image?: string | null;
  category?: string | null;
}) {
  const db = getDb();
  if (!input.title.trim()) throw new Error("TITLE_REQUIRED");
  if (!Number.isFinite(input.price)) throw new Error("PRICE_REQUIRED");
  const stmt = db.prepare(
    "INSERT INTO products (title, title_fr, title_ar, description, description_fr, description_ar, price, discount_price, image, category) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  const title = input.title.trim();
  const info = stmt.run(
    title,
    input.title_fr?.trim() ?? title,
    input.title_ar?.trim() ?? title,
    input.description ?? null,
    input.description_fr ?? input.description ?? null,
    input.description_ar ?? input.description ?? null,
    input.price,
    input.discount_price ?? null,
    input.image ?? null,
    input.category ?? null,
  );
  return info.lastInsertRowid as number;
}

export function updateProduct(
  id: number,
  input: Partial<{
    title: string;
    title_fr: string | null;
    title_ar: string | null;
    description: string | null;
    description_fr: string | null;
    description_ar: string | null;
    price: number;
    discount_price: number | null;
    image: string | null;
    category: string | null;
  }>,
) {
  const db = getDb();
  const existing = getProductById(id);
  if (!existing) throw new Error("PRODUCT_NOT_FOUND");
  const next = {
    title: input.title?.trim() ?? existing.title,
    title_fr: input.title_fr === undefined ? existing.title_fr ?? existing.title : input.title_fr,
    title_ar: input.title_ar === undefined ? existing.title_ar ?? existing.title : input.title_ar,
    description: input.description ?? existing.description,
    description_fr: input.description_fr === undefined ? existing.description_fr ?? existing.description : input.description_fr,
    description_ar: input.description_ar === undefined ? existing.description_ar ?? existing.description : input.description_ar,
    price: Number.isFinite(input.price ?? NaN) ? (input.price as number) : existing.price,
    discount_price:
      input.discount_price === undefined
        ? existing.discount_price
        : (input.discount_price as number | null),
    image: input.image ?? existing.image,
    category: input.category ?? existing.category,
  };
  const stmt = db.prepare(
    "UPDATE products SET title = ?, title_fr = ?, title_ar = ?, description = ?, description_fr = ?, description_ar = ?, price = ?, discount_price = ?, image = ?, category = ? WHERE id = ?",
  );
  const info = stmt.run(
    next.title,
    next.title_fr,
    next.title_ar,
    next.description,
    next.description_fr,
    next.description_ar,
    next.price,
    next.discount_price,
    next.image,
    next.category,
    id,
  );
  return info.changes > 0;
}

export function deleteProduct(id: number) {
  const db = getDb();
  const info = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return info.changes > 0;
}
