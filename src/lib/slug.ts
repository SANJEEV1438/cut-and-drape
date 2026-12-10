export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function createUniqueSlug(title: string): string {
  const base = slugify(title) || 'design';
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}
