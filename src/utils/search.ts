import type { PropertyListing } from '../types/domain';

/** The one definition of "does this listing match these search filters?" (URL query form). */
export function matchesSearch(item: PropertyListing, params: URLSearchParams): boolean {
  const query = (params.get('q') ?? '').trim().toLowerCase();
  if (query) {
    const haystack = `${item.title} ${item.address} ${item.city} ${item.neighborhood} ${item.mlsNumber} ${item.zip}`;
    if (!haystack.toLowerCase().includes(query)) return false;
  }
  const category = params.get('category');
  if (category && item.category !== category) return false;
  const propertyType = params.get('propertyType');
  if (propertyType && item.propertyType !== propertyType) return false;
  const status = params.get('status');
  if (status && item.status !== status) return false;

  const minPrice = Number(params.get('minPrice') || 0);
  const maxPrice = Number(params.get('maxPrice') || Infinity);
  if (item.price < minPrice || item.price > maxPrice) return false;

  const beds = Number(params.get('beds') || 0);
  if (beds > 0 && (item.beds === null || item.beds < beds)) return false;
  const baths = Number(params.get('baths') || 0);
  if (baths > 0 && (item.baths === null || item.baths < baths)) return false;
  return true;
}
