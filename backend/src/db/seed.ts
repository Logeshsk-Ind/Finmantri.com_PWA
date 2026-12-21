import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { config } from '../config.js';

interface CatalogueProposal {
  categories: Array<{ id: string; label: string }>;
  products: Array<{ id: string; categoryId: string; slug: string; name: string; description?: string }>;
  leadTypes: Array<{ id: string; categoryId: string; slug: string; label: string }>;
}

interface StatusProposal {
  sets: Record<string, string[]>;
  ownerDecisionRequired: boolean;
  note: string;
}

const now = (): string => new Date().toISOString();

export const seedProposalData = (
  db: Database.Database,
  dataDirectory = resolve(process.cwd(), 'data', 'proposals')
): void => {
  const catalogue = JSON.parse(readFileSync(resolve(dataDirectory, 'catalogue.json'), 'utf8')) as CatalogueProposal;
  const statusOptions = JSON.parse(readFileSync(resolve(dataDirectory, 'lead-status-options.json'), 'utf8')) as StatusProposal;
  const timestamp = now();

  db.transaction(() => {
    const category = db.prepare(`
      INSERT INTO product_categories (id, label, active) VALUES (?, ?, 1)
      ON CONFLICT(id) DO UPDATE SET label = excluded.label
    `);
    for (const row of catalogue.categories) category.run(row.id, row.label);

    const product = db.prepare(`
      INSERT INTO products (id, category_id, slug, name, description, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, slug = excluded.slug,
        name = excluded.name, description = excluded.description, updated_at = excluded.updated_at
    `);
    for (const row of catalogue.products) product.run(row.id, row.categoryId, row.slug, row.name, row.description || '', timestamp);

    const leadType = db.prepare(`
      INSERT INTO lead_types (id, category_id, slug, label, active) VALUES (?, ?, ?, ?, 1)
      ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, slug = excluded.slug, label = excluded.label
    `);
    for (const row of catalogue.leadTypes) leadType.run(row.id, row.categoryId, row.slug, row.label);

    const setting = db.prepare(`
      INSERT INTO member2_settings (key, value, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `);
    setting.run('lead_status_options', JSON.stringify(statusOptions), timestamp);
    if (config.leadStatusSet) setting.run('lead_status_set', config.leadStatusSet, timestamp);

    const page = db.prepare(`
      INSERT INTO content_pages (slug, title, body, status, updated_at) VALUES (?, ?, '', 'content_pending', ?)
      ON CONFLICT(slug) DO NOTHING
    `);
    const pages = [
      ['terms', 'Terms and conditions'],
      ['lead-rules', 'Lead rules'],
      ['payout-rules', 'Payout rules'],
      ['checklist', 'Checklist'],
      ['about-us', 'About Us'],
      ['product-copy', 'Product copy'],
      ['monthly-schemes', 'Monthly schemes']
    ];
    for (const [slug, title] of pages) page.run(slug, title, timestamp);
  })();
};
