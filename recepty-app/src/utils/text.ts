export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function formatServings(count: number): string {
  if (count === 1) return '1 porce';
  if (count >= 2 && count <= 4) return `${count} porce`;
  return `${count} porcí`;
}
