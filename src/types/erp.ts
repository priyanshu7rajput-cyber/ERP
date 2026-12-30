export type PartyType = 'CUSTOMER' | 'VENDOR' | 'BOTH';

export interface Company {
  id: string;
  name: string;
  legal_name: string;
  gstin: string;
  state: string;
  state_code: string;
  email: string;
  phone: string;
  address: string;
  currency: string;
}

export interface Branch {
  id: string;
  company_id: string;
  name: string;
  code: string;
  gstin?: string;
  state: string;
  state_code: string;
  address: string;
  phone: string;
  is_main: boolean;
}

export interface Party {
  id: string;
  company_id: string;
  type: PartyType;
  name: string;
  contact_person?: string;
  phone: string;
  email?: string;
  gstin?: string;
  state: string;
  state_code: string;
  address: string;
  opening_balance: number; // positive = receivable (debit), negative = payable (credit)
  current_balance: number;
  credit_limit?: number;
}

export interface Item {
  id: string;
  company_id: string;
  name: string;
  sku: string;
  barcode?: string;
  hsn_code: string;
  category: string;
  brand?: string;
  series?: string;
  item_type?: 'NORMAL' | 'SERIAL';
  serial_numbers?: string[];
  unit: string; // PCS, BOX, KG, LTR, MTR
  purchase_price: number;
  selling_price: number;
  gst_rate: number; // 0, 5, 12, 18, 28
  current_stock: number;
  reorder_level: number;
  description?: string;
}

export interface TransactionItem {
  item_id: string;
  item_name: string;
  sku: string;
  hsn_code: string;
  quantity: number;
  unit: string;
  unit_price: number;
  discount_percent: number;
  discount_amount: number;
  taxable_amount: number;
  gst_rate: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  total_amount: number;
  serial_numbers?: string[];
}

export type PaymentStatus = 'PAID' | 'PARTIAL' | 'UNPAID';
export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'UPI' | 'CHEQUE' | 'CREDIT';

export type DaybookType =
  | 'SALES'
  | 'PURCHASE'
  | 'SALES_RETURN'
  | 'PURCHASE_RETURN'
  | 'CASH'
  | 'BANK';

export interface Daybook {
  id: string;
  company_id: string;
  name: string;
  type: DaybookType;
  code?: string;
}

export interface SaleInvoice {
  id: string;
  invoice_number: string;
  company_id: string;
  branch_id: string;
  daybook_id?: string;
  daybook_name?: string;
  customer_id: string;
  customer_name: string;
  customer_gstin?: string;
  customer_state: string;
  date: string;
  due_date: string;
  items: TransactionItem[];
  subtotal: number;
  total_discount: number;
  total_cgst: number;
  total_sgst: number;
  total_igst: number;
  total_tax: number;
  round_off: number;
  grand_total: number;
  paid_amount: number;
  balance_due: number;
  payment_status: PaymentStatus;
  payment_account_id?: string;
  notes?: string;
  created_at: string;
}

export interface SaleReturn {
  id: string;
  return_number: string; // Credit Note number
  original_invoice_id?: string;
  original_invoice_number?: string;
  company_id: string;
  branch_id: string;
  daybook_id?: string;
  daybook_name?: string;
  customer_id: string;
  customer_name: string;
  customer_gstin?: string;
  date: string;
  items: TransactionItem[];
  subtotal: number;
  total_tax: number;
  grand_total: number;
  reason: string;
  refund_status: 'CREDITED_TO_ACCOUNT' | 'CASH_REFUNDED' | 'BANK_REFUNDED';
  refund_account_id?: string;
  created_at: string;
}

export interface PurchaseBill {
  id: string;
  bill_number: string; // Vendor Bill / Reference #
  voucher_number: string; // Internal purchase #
  company_id: string;
  branch_id: string;
  daybook_id?: string;
  daybook_name?: string;
  vendor_id: string;
  vendor_name: string;
  vendor_gstin?: string;
  vendor_state: string;
  date: string;
  due_date: string;
  items: TransactionItem[];
  subtotal: number;
  total_discount: number;
  total_cgst: number;
  total_sgst: number;
  total_igst: number;
  total_tax: number;
  round_off: number;
  grand_total: number;
  paid_amount: number;
  balance_due: number;
  payment_status: PaymentStatus;
  payment_account_id?: string;
  notes?: string;
  created_at: string;
}

export interface PurchaseReturn {
  id: string;
  return_number: string; // Debit Note number
  original_bill_id?: string;
  original_bill_number?: string;
  company_id: string;
  branch_id: string;
  daybook_id?: string;
  daybook_name?: string;
  vendor_id: string;
  vendor_name: string;
  vendor_gstin?: string;
  date: string;
  items: TransactionItem[];
  subtotal: number;
  total_tax: number;
  grand_total: number;
  reason: string;
  adjustment_status: 'DEBITED_TO_ACCOUNT' | 'CASH_RECEIVED' | 'BANK_RECEIVED';
  adjustment_account_id?: string;
  created_at: string;
}

export type AccountType = 'CASH' | 'BANK';

export interface BankCashAccount {
  id: string;
  company_id: string;
  name: string;
  type: AccountType;
  account_number?: string;
  bank_name?: string;
  ifsc_code?: string;
  branch_name?: string;
  current_balance: number;
  is_default: boolean;
}

export type VoucherType = 'PAYMENT' | 'RECEIPT' | 'CONTRA';

export interface Voucher {
  id: string;
  voucher_number: string;
  company_id: string;
  branch_id: string;
  daybook_id?: string;
  daybook_name?: string;
  voucher_type: VoucherType;
  date: string;
  account_id: string; // Source account (e.g., Bank or Cash paying / receiving)
  account_name: string;
  to_account_id?: string; // For CONTRA: Destination cash/bank account
  to_account_name?: string;
  party_id?: string; // For Payment / Receipt: Vendor / Customer
  party_name?: string;
  amount: number;
  payment_mode: 'CASH' | 'NEFT_RTGS' | 'CHEQUE' | 'UPI';
  reference_no?: string; // Cheque # or UTR #
  narration: string;
  created_at: string;
}

export type ActiveTab =
  | 'dashboard'
  | 'tasks'
  | 'users'
  | 'sales'
  | 'sales-return'
  | 'purchase'
  | 'purchase-return'
  | 'banking'
  | 'inventory'
  | 'parties'
  | 'settings'
  | 'reports';
