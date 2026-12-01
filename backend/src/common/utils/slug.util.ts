export function slugify(input: string): string {
  const normalized = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return normalized || 'item';
}

export async function generateUniqueSlug(
  baseText: string,
  existsFn: (candidate: string) => Promise<boolean>,
): Promise<string> {
  const base = slugify(baseText);
  if (!(await existsFn(base))) {
    return base;
  }

  let counter = 2;
  while (await existsFn(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}
