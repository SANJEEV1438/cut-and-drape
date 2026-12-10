import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import XLSX from 'xlsx';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

const SECTION_TO_SLUG: Record<string, string> = {
  Nighty: 'nighty',
  Blouses: 'blouses',
  'Salwar Suits, Kurtis & Bottoms': 'salwar-suits-kurtis-bottoms',
  'Sarees, Lehengas & Gowns': 'sarees-lehengas-gowns',
  'Common Alterations & Extras': 'common-alterations-extras',
};

async function main() {
  const xlsxPath = path.resolve(process.cwd(), '..', 'price_list.xlsx');
  const wb = XLSX.readFile(xlsxPath);
  const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets['Price List'], { header: 1 });

  const { data: categories, error: catErr } = await supabase
    .from('categories')
    .select('id, slug')
    .eq('kind', 'service');

  if (catErr) throw catErr;
  const slugToId = Object.fromEntries((categories ?? []).map((c) => [c.slug, c.id]));

  const items: Array<Record<string, unknown>> = [];
  let sortOrder = 1;

  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 6) continue;
    const [section, nameEn, nameTa, minPrice, maxPrice, openEnded, , notes] = row;
    if (!section || section === 'Section' || !nameEn) continue;

    const slug = SECTION_TO_SLUG[String(section).trim()];
    const categoryId = slugToId[slug];
    if (!categoryId) continue;

    items.push({
      category_id: categoryId,
      name_en: String(nameEn).trim(),
      name_ta: String(nameTa || nameEn).trim(),
      min_price: Number(minPrice) || 0,
      max_price: maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : null,
      open_ended: String(openEnded).trim().toLowerCase() === 'yes',
      notes: notes ? String(notes).trim() : null,
      sort_order: sortOrder++,
      is_active: true,
    });
  }

  const { count } = await supabase.from('price_items').select('*', { count: 'exact', head: true });
  if (count && count > 0) {
    console.log(`price_items already has ${count} rows. Skipping duplicate seed.`);
    return;
  }

  const { error: insertErr } = await supabase.from('price_items').insert(items);
  if (insertErr) throw insertErr;
  console.log(`Successfully seeded ${items.length} price_items.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
