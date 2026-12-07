import type { LeadStatus, PropertyStatus } from '../types/domain';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('en-US');

export function formatPrice(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatCompactPrice(amount: number): string {
  if (amount >= 1_000_000) {
    const val = (amount / 1_000_000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
    return `$${val}M`;
  }
  return `$${Math.round(amount / 1000)}k`;
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function getPropertyStatusBadgeClass(status: PropertyStatus): string {
  switch (status) {
    case 'New Listing':
      return 'badge badge--forest';
    case 'Open House':
      return 'badge badge--brass';
    case 'Under Contract':
      return 'badge badge--warning';
    case 'Active':
    default:
      return 'badge badge--sage';
  }
}

export function getLeadStatusBadgeClass(status: LeadStatus): string {
  switch (status) {
    case 'New':
      return 'badge badge--info';
    case 'Contacted':
      return 'badge badge--brass';
    case 'Showing Scheduled':
      return 'badge badge--forest';
    case 'Qualified':
      return 'badge badge--success';
    case 'Archived':
    default:
      return 'badge badge--stone';
  }
}
