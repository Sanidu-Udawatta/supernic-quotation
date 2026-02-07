export type QuotationType = 'supernic' | 'supun' | 'multi';

export interface QuotationItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface QuotationData {
  type: QuotationType;
  date: string;
  receiver: string;
  title: string;
  items: QuotationItem[];
}
