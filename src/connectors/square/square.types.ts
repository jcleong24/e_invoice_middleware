export interface SquareMoney {
  amount: number;
  currency: string;
}

export interface SquareOrderLineItem {
  uid?: string;
  name?: string;
  quantity?: string;
  base_price_money?: SquareMoney;
  total_money?: SquareMoney;
}

export interface SquareOrder {
  id: string;
  location_id?: string;
  created_at: string;
  updated_at: string;
  closed_at?: string;
  state?: string;
  line_items?: SquareOrderLineItem[];
  total_money?: SquareMoney;
}

export interface SquareSearchOrdersResponse {
  orders?: SquareOrder[];
  cursor?: string;
  errors?: Array<{
    code: string;
    details?: string;
    category?: string;
  }>;
}
