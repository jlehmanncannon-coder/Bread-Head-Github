export interface PurchaseEvent {
  shop: string;
  item: string;
  count: number;
  price_c: number;
  total_c: number;
  paid_with: 'cash' | 'notes' | 'signet';
}

export interface SaleEvent {
  shop: string;
  item: string;
  count: number;
  price_c: number;
  total_c: number;
  stolen: boolean;
}

export interface ShopRestockedEvent {
  shop: string;
  day: number;
  sale: { tag: string; frac: number } | null;
}

declare module '../core/events' {
  interface RuleEvents {
    purchase: PurchaseEvent;
    sale: SaleEvent;
    shop_restocked: ShopRestockedEvent;
  }
}

export {};
