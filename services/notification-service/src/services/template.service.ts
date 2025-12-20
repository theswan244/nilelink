import fs from 'fs/promises';
import path from 'path';

function getValue(obj: unknown, dottedKey: string): unknown {
  if (!obj || typeof obj !== 'object') return undefined;
  const parts = dottedKey.split('.');
  let current: any = obj;
  for (const p of parts) {
    if (current == null) return undefined;
    current = current[p];
  }
  return current;
}

export function renderTemplate(template: string, variables: Record<string, unknown> = {}): string {
  return template.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_match, key) => {
    const value = getValue(variables, key);
    if (value === null || value === undefined) return '';
    return String(value);
  });
}

export async function loadTemplate(
  name: string,
  format: 'html' | 'text',
  locale?: string
): Promise<string | null> {
  const ext = format === 'html' ? 'html' : 'txt';
  const baseName = name.endsWith(`.${ext}`) ? name : `${name}.${ext}`;

  const candidates = [
    locale ? baseName.replace(`.${ext}`, `.${locale}.${ext}`) : null,
    baseName,
  ].filter(Boolean) as string[];

  const searchRoots = [
    path.resolve(process.cwd(), 'services/notification-service/src/templates'),
    path.resolve(process.cwd(), 'services/notification-service/dist/templates'),
    path.join(__dirname, '..', 'templates'),
  ];

  for (const root of searchRoots) {
    for (const candidate of candidates) {
      try {
        const filePath = path.join(root, candidate);
        const content = await fs.readFile(filePath, 'utf8');
        return content;
      } catch {
        // ignore
      }
    }
  }

  return null;
}
