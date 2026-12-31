'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Company,
  Branch,
  Party,
  Item,
  SaleInvoice,
  SaleReturn,
  PurchaseBill,
  PurchaseReturn,
  BankCashAccount,
  Voucher,
  ActiveTab,
  TransactionItem,
  Daybook,
} from '@/types/erp';

// Initial Companies
const initialCompanies: Company[] = [
  {
    id: 'comp-1',
    name: 'Rajput Enterprises Pvt Ltd',
    legal_name: 'Rajput Enterprises Private Limited',
    gstin: '07AAAAA1234A1Z5',
    state: 'Delhi',
    state_code: '07',
    email: 'contact@rajputenterprises.com',
    phone: '+91 98765 43210',
    address: 'Plot 42, Okhla Industrial Area Phase-III, New Delhi',
    currency: 'INR',
  },
  {
    id: 'comp-2',
    name: 'Apex Industrial Solutions',
    legal_name: 'Apex Industrial Solutions LLP',
    gstin: '27BBBBB5678B1Z2',
    state: 'Maharashtra',
    state_code: '27',
    email: 'info@apexindustries.in',
    phone: '+91 98111 22334',
    address: 'Sector 18, MIDC, Andheri East, Mumbai',
    currency: 'INR',
  },
];

// Initial Branches
const initialBranches: Branch[] = [
  {
    id: 'branch-1',
    company_id: 'comp-1',
    name: 'Central Warehouse & HQ',
    code: 'DEL-HQ',
    gstin: '07AAAAA1234A1Z5',
    state: 'Delhi',
    state_code: '07',
    address: 'Plot 42, Okhla Phase-III, New Delhi',
    phone: '+91 98765 43210',
    is_main: true,
  },
  {
    id: 'branch-2',
    company_id: 'comp-1',
    name: 'Gurugram Distribution Hub',
    code: 'GGN-01',
    gstin: '06AAAAA1234A1Z3',
    state: 'Haryana',
    state_code: '06',
    address: 'Udyog Vihar Phase 4, Gurugram, Haryana',
    phone: '+91 98765 43211',
    is_main: false,
  },
];

// Initial Accounts
const initialAccounts: BankCashAccount[] = [
  {
    id: 'acc-1',
    company_id: 'comp-1',
    name: 'Main Cash Register',
    type: 'CASH',
    current_balance: 145000,
    is_default: true,
  },
  {
    id: 'acc-2',
    company_id: 'comp-1',
    name: 'HDFC Current A/c',
    type: 'BANK',
    bank_name: 'HDFC Bank',
    account_number: '50200088991122',
    ifsc_code: 'HDFC0001234',
    branch_name: 'Okhla Phase 3',
    current_balance: 850000,
    is_default: false,
  },
  {
    id: 'acc-3',
    company_id: 'comp-1',
    name: 'State Bank of India A/c',
    type: 'BANK',
    bank_name: 'SBI',
    account_number: '39281047192',
    ifsc_code: 'SBIN0004567',
    branch_name: 'Nehru Place',
    current_balance: 320000,
    is_default: false,
  },
];

// Initial Parties
const initialParties: Party[] = [
  {
    id: 'pty-1',
    company_id: 'comp-1',
    type: 'CUSTOMER',
    name: 'Sharma Infotech Systems',
    contact_person: 'Rahul Sharma',
    phone: '+91 98101 23456',
    email: 'billing@sharmainfotech.com',
    gstin: '07AAACS1234F1Z8',
    state: 'Delhi',
    state_code: '07',
    address: 'B-14, Commercial Complex, Connaught Place, New Delhi',
    opening_balance: 45000,
    current_balance: 62500,
    credit_limit: 200000,
  },
  {
    id: 'pty-2',
    company_id: 'comp-1',
    type: 'CUSTOMER',
    name: 'Vikas Trading Co',
    contact_person: 'Vikas Gupta',
    phone: '+91 98202 34567',
    email: 'vikas@vikastrading.in',
    gstin: '06AAAFV4321D1ZA',
    state: 'Haryana',
    state_code: '06',
    address: 'Shop 12, Main Auto Market, Sector 14, Gurugram',
    opening_balance: 15000,
    current_balance: 15000,
    credit_limit: 100000,
  },
  {
    id: 'pty-3',
    company_id: 'comp-1',
    type: 'CUSTOMER',
    name: 'Walk-in Retail Customer',
    phone: '+91 98000 00000',
    state: 'Delhi',
    state_code: '07',
    address: 'Counter Cash Sale',
    opening_balance: 0,
    current_balance: 0,
  },
  {
    id: 'pty-4',
    company_id: 'comp-1',
    type: 'VENDOR',
    name: 'Supertron Electronics Ltd',
    contact_person: 'Amit Saxena',
    phone: '+91 98303 45678',
    email: 'orders@supertronindia.com',
    gstin: '07AAACT9876E1Z1',
    state: 'Delhi',
    state_code: '07',
    address: 'Electronics Hardware Park, Mayapuri, New Delhi',
    opening_balance: -180000,
    current_balance: -215000,
  },
  {
    id: 'pty-5',
    company_id: 'comp-1',
    type: 'VENDOR',
    name: 'Ingram Micro India Ltd',
    contact_person: 'Pooja Iyer',
    phone: '+91 98404 56789',
    email: 'supply@ingrammicro.co.in',
    gstin: '27AAACI5432B1Z6',
    state: 'Maharashtra',
    state_code: '27',
    address: 'Logistics Park, Bhiwandi, Thane, Maharashtra',
    opening_balance: -95000,
    current_balance: -95000,
  },
];

// Initial Items
const initialItems: Item[] = [
  {
    id: 'itm-1',
    company_id: 'comp-1',
    name: 'Pro Gaming Laptop Core i7 16GB',
    sku: 'LAP-I7-16G',
    barcode: '890123456701',
    hsn_code: '8471',
    category: 'Computers',
    unit: 'PCS',
    purchase_price: 54000,
    selling_price: 68500,
    gst_rate: 18,
    current_stock: 18,
    reorder_level: 5,
    description: '15.6 inch FHD 144Hz, RTX 4060, 512GB SSD',
  },
  {
    id: 'itm-2',
    company_id: 'comp-1',
    name: 'Silent Wireless Optical Mouse',
    sku: 'MOU-WL-01',
    barcode: '890123456702',
    hsn_code: '8471',
    category: 'Accessories',
    unit: 'PCS',
    purchase_price: 320,
    selling_price: 650,
    gst_rate: 18,
    current_stock: 6, // Low stock alert! (Reorder level is 15)
    reorder_level: 15,
    description: '2.4GHz rechargeable wireless mouse with mute click',
  },
  {
    id: 'itm-3',
    company_id: 'comp-1',
    name: 'Mechanical RGB Gaming Keyboard',
    sku: 'KEY-MEC-RGB',
    barcode: '890123456703',
    hsn_code: '8471',
    category: 'Accessories',
    unit: 'PCS',
    purchase_price: 1750,
    selling_price: 2950,
    gst_rate: 18,
    current_stock: 42,
    reorder_level: 10,
    description: 'Blue clicky switches, braided cable, RGB backlighting',
  },
  {
    id: 'itm-4',
    company_id: 'comp-1',
    name: '27-inch 4K UHD IPS Designer Monitor',
    sku: 'MON-27-4K',
    barcode: '890123456704',
    hsn_code: '8528',
    category: 'Monitors',
    unit: 'PCS',
    purchase_price: 18500,
    selling_price: 25400,
    gst_rate: 18,
    current_stock: 12,
    reorder_level: 4,
    description: '100% sRGB, Type-C 65W charging, Height adjustable',
  },
  {
    id: 'itm-5',
    company_id: 'comp-1',
    name: 'Cat-6 UTP High Speed Cable Drum 305m',
    sku: 'CAB-CAT6-305',
    barcode: '890123456705',
    hsn_code: '8544',
    category: 'Networking',
    unit: 'BOX',
    purchase_price: 3800,
    selling_price: 5300,
    gst_rate: 18,
    current_stock: 3, // Low stock alert! (Reorder level is 8)
    reorder_level: 8,
    description: 'Pure copper 23 AWG gigabit network cable',
  },
];

// Initial Sales
const initialSales: SaleInvoice[] = [
  {
    id: 'sale-1',
    invoice_number: 'INV-2026-001',
    company_id: 'comp-1',
    branch_id: 'branch-1',
    customer_id: 'pty-1',
    customer_name: 'Sharma Infotech Systems',
    customer_gstin: '07AAACS1234F1Z8',
    customer_state: 'Delhi',
    date: '2026-11-18',
    due_date: '2026-12-03',
    items: [
      {
        item_id: 'itm-1',
        item_name: 'Pro Gaming Laptop Core i7 16GB',
        sku: 'LAP-I7-16G',
        hsn_code: '8471',
        quantity: 2,
        unit: 'PCS',
        unit_price: 68500,
        discount_percent: 0,
        discount_amount: 0,
        taxable_amount: 137000,
        gst_rate: 18,
        cgst_amount: 12330,
        sgst_amount: 12330,
        igst_amount: 0,
        total_amount: 161660,
      },
      {
        item_id: 'itm-3',
        item_name: 'Mechanical RGB Gaming Keyboard',
        sku: 'KEY-MEC-RGB',
        hsn_code: '8471',
        quantity: 2,
        unit: 'PCS',
        unit_price: 2950,
        discount_percent: 0,
        discount_amount: 0,
        taxable_amount: 5900,
        gst_rate: 18,
        cgst_amount: 531,
        sgst_amount: 531,
        igst_amount: 0,
        total_amount: 6962,
      },
    ],
    subtotal: 142900,
    total_discount: 0,
    total_cgst: 12861,
    total_sgst: 12861,
    total_igst: 0,
    total_tax: 25722,
    round_off: -0.22,
    grand_total: 168622,
    paid_amount: 100000,
    balance_due: 68622,
    payment_status: 'PARTIAL',
    payment_account_id: 'acc-2',
    notes: 'Partial payment received via HDFC NetBanking. Balance due in 15 days.',
    created_at: '2026-11-18T11:30:00Z',
  },
];

// Initial Sales Returns
const initialSalesReturns: SaleReturn[] = [
  {
    id: 'sret-1',
    return_number: 'CN-2026-001',
    original_invoice_id: 'sale-1',
    original_invoice_number: 'INV-2026-001',
    company_id: 'comp-1',
    branch_id: 'branch-1',
    customer_id: 'pty-1',
    customer_name: 'Sharma Infotech Systems',
    customer_gstin: '07AAACS1234F1Z8',
    date: '2026-11-19',
    items: [
      {
        item_id: 'itm-3',
        item_name: 'Mechanical RGB Gaming Keyboard',
        sku: 'KEY-MEC-RGB',
        hsn_code: '8471',
        quantity: 1,
        unit: 'PCS',
        unit_price: 2950,
        discount_percent: 0,
        discount_amount: 0,
        taxable_amount: 2950,
        gst_rate: 18,
        cgst_amount: 265.5,
        sgst_amount: 265.5,
        igst_amount: 0,
        total_amount: 3481,
      },
    ],
    subtotal: 2950,
    total_tax: 531,
    grand_total: 3481,
    reason: 'Client wanted wireless keyboard instead. Restocked in perfect condition.',
    refund_status: 'CREDITED_TO_ACCOUNT',
    created_at: '2026-11-19T14:10:00Z',
  },
];

// Initial Purchases
const initialPurchases: PurchaseBill[] = [
  {
    id: 'pur-1',
    bill_number: 'SUP-9921',
    voucher_number: 'PUR-2026-001',
    company_id: 'comp-1',
    branch_id: 'branch-1',
    vendor_id: 'pty-4',
    vendor_name: 'Supertron Electronics Ltd',
    vendor_gstin: '07AAACT9876E1Z1',
    vendor_state: 'Delhi',
    date: '2026-11-15',
    due_date: '2026-11-30',
    items: [
      {
        item_id: 'itm-1',
        item_name: 'Pro Gaming Laptop Core i7 16GB',
        sku: 'LAP-I7-16G',
        hsn_code: '8471',
        quantity: 5,
        unit: 'PCS',
        unit_price: 54000,
        discount_percent: 0,
        discount_amount: 0,
        taxable_amount: 270000,
        gst_rate: 18,
        cgst_amount: 24300,
        sgst_amount: 24300,
        igst_amount: 0,
        total_amount: 318600,
      },
    ],
    subtotal: 270000,
    total_discount: 0,
    total_cgst: 24300,
    total_sgst: 24300,
    total_igst: 0,
    total_tax: 48600,
    round_off: 0,
    grand_total: 318600,
    paid_amount: 150000,
    balance_due: 168600,
    payment_status: 'PARTIAL',
    payment_account_id: 'acc-2',
    notes: 'Advance paid 1.5 Lakh via RTGS.',
    created_at: '2026-11-15T10:00:00Z',
  },
  {
    id: 'pur-2',
    bill_number: 'INV-0012',
    voucher_number: 'PUR-2026-002',
    company_id: 'comp-1',
    branch_id: 'branch-1',
    vendor_id: 'pty-stripe',
    vendor_name: 'Stripe',
    vendor_gstin: '27AABCS1429B1ZB',
    vendor_state: 'Maharashtra',
    date: 'Oct 12, 2026',
    due_date: 'Oct 26, 2026',
    items: [
      {
        item_id: 'itm-srv-1',
        item_name: 'Website design (UI/UX)',
        sku: 'SRV-UIUX',
        hsn_code: '998314',
        quantity: 1,
        unit: 'HRS',
        unit_price: 1800,
        discount_percent: 0,
        discount_amount: 0,
        taxable_amount: 1800,
        gst_rate: 0,
        cgst_amount: 0,
        sgst_amount: 0,
        igst_amount: 0,
        total_amount: 1800,
      },
      {
        item_id: 'itm-srv-2',
        item_name: 'Front-end development',
        sku: 'SRV-DEV',
        hsn_code: '998314',
        quantity: 1,
        unit: 'HRS',
        unit_price: 600,
        discount_percent: 0,
        discount_amount: 0,
        taxable_amount: 600,
        gst_rate: 0,
        cgst_amount: 0,
        sgst_amount: 0,
        igst_amount: 0,
        total_amount: 600,
      },
    ],
    subtotal: 2400,
    total_discount: 0,
    total_cgst: 0,
    total_sgst: 0,
    total_igst: 0,
    total_tax: 0,
    round_off: 0,
    grand_total: 2400,
    paid_amount: 0,
    balance_due: 2400,
    payment_status: 'UNPAID',
    notes: 'Website development project Net 14.',
    created_at: '2026-10-12T10:00:00Z',
  },
];

// Initial Purchase Returns
const initialPurchaseReturns: PurchaseReturn[] = [
  {
    id: 'pret-1',
    return_number: 'DN-2026-001',
    original_bill_id: 'pur-1',
    original_bill_number: 'SUP-9921',
    company_id: 'comp-1',
    branch_id: 'branch-1',
    vendor_id: 'pty-4',
    vendor_name: 'Supertron Electronics Ltd',
    vendor_gstin: '07AAACT9876E1Z1',
    date: '2026-11-17',
    items: [
      {
        item_id: 'itm-1',
        item_name: 'Pro Gaming Laptop Core i7 16GB',
        sku: 'LAP-I7-16G',
        hsn_code: '8471',
        quantity: 1,
        unit: 'PCS',
        unit_price: 54000,
        discount_percent: 0,
        discount_amount: 0,
        taxable_amount: 54000,
        gst_rate: 18,
        cgst_amount: 4860,
        sgst_amount: 4860,
        igst_amount: 0,
        total_amount: 63720,
      },
    ],
    subtotal: 54000,
    total_tax: 9720,
    grand_total: 63720,
    reason: 'Screen pixel defect on 1 unit. Returned to vendor for credit.',
    adjustment_status: 'DEBITED_TO_ACCOUNT',
    created_at: '2026-11-17T16:00:00Z',
  },
];

// Initial Vouchers
const initialVouchers: Voucher[] = [
  {
    id: 'vch-1',
    voucher_number: 'RCP-2026-001',
    company_id: 'comp-1',
    branch_id: 'branch-1',
    voucher_type: 'RECEIPT',
    date: '2026-11-18',
    account_id: 'acc-2',
    account_name: 'HDFC Current A/c',
    party_id: 'pty-1',
    party_name: 'Sharma Infotech Systems',
    amount: 100000,
    payment_mode: 'NEFT_RTGS',
    reference_no: 'HDFCR92817291',
    narration: 'Received against invoice INV-2026-001',
    created_at: '2026-11-18T11:45:00Z',
  },
  {
    id: 'vch-2',
    voucher_number: 'PAY-2026-001',
    company_id: 'comp-1',
    branch_id: 'branch-1',
    voucher_type: 'PAYMENT',
    date: '2026-11-16',
    account_id: 'acc-2',
    account_name: 'HDFC Current A/c',
    party_id: 'pty-4',
    party_name: 'Supertron Electronics Ltd',
    amount: 150000,
    payment_mode: 'NEFT_RTGS',
    reference_no: 'UTR8192839182',
    narration: 'Advance payment against PO SUP-9921',
    created_at: '2026-11-16T12:00:00Z',
  },
  {
    id: 'vch-3',
    voucher_number: 'CNT-2026-001',
    company_id: 'comp-1',
    branch_id: 'branch-1',
    voucher_type: 'CONTRA',
    date: '2026-11-19',
    account_id: 'acc-2',
    account_name: 'HDFC Current A/c',
    to_account_id: 'acc-1',
    to_account_name: 'Main Cash Register',
    amount: 25000,
    payment_mode: 'CHEQUE',
    reference_no: 'CHQ-882190',
    narration: 'Cash withdrawal from bank for petty cash register',
    created_at: '2026-11-19T09:30:00Z',
  },
];

interface FinancialSummary {
  totalSales: number;
  totalSalesReturns: number;
  netSales: number;
  totalPurchases: number;
  totalPurchaseReturns: number;
  netPurchases: number;
  totalCash: number;
  totalBank: number;
  totalCashAndBank: number;
  totalReceivables: number;
  totalPayables: number;
  totalOutputTax: number;
  totalInputTax: number;
  netTaxPayable: number;
  lowStockCount: number;
  totalInventoryValuation: number;
}

const initialDaybooks: Daybook[] = [
  { id: 'db-sales-1', company_id: 'comp-1', name: 'Main Sales Daybook', type: 'SALES', code: 'SAL' },
  { id: 'db-pur-1', company_id: 'comp-1', name: 'Main Purchase Daybook', type: 'PURCHASE', code: 'PUR' },
  { id: 'db-sret-1', company_id: 'comp-1', name: 'Sales Return Book (CN)', type: 'SALES_RETURN', code: 'SCN' },
  { id: 'db-pret-1', company_id: 'comp-1', name: 'Purchase Return Book (DN)', type: 'PURCHASE_RETURN', code: 'PDN' },
  { id: 'db-cash-1', company_id: 'comp-1', name: 'Main Cash Book', type: 'CASH', code: 'CSH' },
  { id: 'db-bank-1', company_id: 'comp-1', name: 'Main Bank Book', type: 'BANK', code: 'BNK' },
];

interface ERPContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  companies: Company[];
  activeCompany: Company;
  setActiveCompanyId: (id: string) => void;
  branches: Branch[];
  activeBranch: Branch;
  setActiveBranchId: (id: string) => void;
  parties: Party[];
  items: Item[];
  sales: SaleInvoice[];
  salesReturns: SaleReturn[];
  purchases: PurchaseBill[];
  purchaseReturns: PurchaseReturn[];
  accounts: BankCashAccount[];
  vouchers: Voucher[];
  daybooks: Daybook[];
  financialSummary: FinancialSummary;

  // Actions
  addSale: (sale: Omit<SaleInvoice, 'id' | 'created_at'>) => void;
  updateSale: (id: string, sale: Partial<SaleInvoice>) => void;
  deleteSale: (id: string) => void;
  addSaleReturn: (sReturn: Omit<SaleReturn, 'id' | 'created_at'>) => void;
  updateSaleReturn: (id: string, sReturn: Partial<SaleReturn>) => void;
  deleteSaleReturn: (id: string) => void;
  addPurchase: (purchase: Omit<PurchaseBill, 'id' | 'created_at'>) => void;
  updatePurchase: (id: string, purchase: Partial<PurchaseBill>) => void;
  deletePurchase: (id: string) => void;
  addPurchaseReturn: (pReturn: Omit<PurchaseReturn, 'id' | 'created_at'>) => void;
  updatePurchaseReturn: (id: string, pReturn: Partial<PurchaseReturn>) => void;
  deletePurchaseReturn: (id: string) => void;
  addVoucher: (voucher: Omit<Voucher, 'id' | 'created_at'>) => void;
  updateVoucher: (id: string, voucher: Partial<Voucher>) => void;
  deleteVoucher: (id: string) => void;
  addItem: (item: Omit<Item, 'id'>) => void;
  updateItem: (id: string, item: Partial<Item>) => void;
  addParty: (party: Omit<Party, 'id'>) => void;
  updateParty: (id: string, party: Partial<Party>) => void;
  addCompany: (company: Omit<Company, 'id'>) => void;
  addBranch: (branch: Omit<Branch, 'id'>) => void;
  addAccount: (account: Omit<BankCashAccount, 'id'>) => void;
  addDaybook: (daybook: Omit<Daybook, 'id'>) => void;
  updateDaybook: (id: string, updates: Partial<Daybook>) => void;
  deleteDaybook: (id: string) => void;
  resetToSampleData: () => void;
}

const ERPContext = createContext<ERPContextType | undefined>(undefined);

export function ERPProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  const [isHydrated, setIsHydrated] = useState(false);
  const [companies, setCompanies] = useState<Company[]>(initialCompanies);
  const [activeCompanyId, setActiveCompanyId] = useState<string>('comp-1');
  const [branches, setBranches] = useState<Branch[]>(initialBranches);
  const [activeBranchId, setActiveBranchId] = useState<string>('branch-1');
  const [parties, setParties] = useState<Party[]>(initialParties);
  const [items, setItems] = useState<Item[]>(initialItems);
  const [accounts, setAccounts] = useState<BankCashAccount[]>(initialAccounts);
  const [sales, setSales] = useState<SaleInvoice[]>(initialSales);
  const [salesReturns, setSalesReturns] = useState<SaleReturn[]>(initialSalesReturns);
  const [purchases, setPurchases] = useState<PurchaseBill[]>(initialPurchases);
  const [purchaseReturns, setPurchaseReturns] = useState<PurchaseReturn[]>(initialPurchaseReturns);
  const [vouchers, setVouchers] = useState<Voucher[]>(initialVouchers);
  const [daybooks, setDaybooks] = useState<Daybook[]>(initialDaybooks);

  // Hydrate from localStorage after mount to avoid SSR hydration mismatches
  useEffect(() => {
    const readStorage = <T,>(key: string, setter: (val: T) => void) => {
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          setter(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
    };

    readStorage('erp_companies', setCompanies);
    readStorage('erp_branches', setBranches);
    readStorage('erp_parties', setParties);
    readStorage('erp_items', setItems);
    readStorage('erp_accounts', setAccounts);
    readStorage('erp_sales', setSales);
    readStorage('erp_sales_returns', setSalesReturns);
    readStorage('erp_purchases', setPurchases);
    readStorage('erp_purchase_returns', setPurchaseReturns);
    readStorage('erp_vouchers', setVouchers);
    readStorage('erp_daybooks', setDaybooks);
    setIsHydrated(true);
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem('erp_companies', JSON.stringify(companies));
    localStorage.setItem('erp_branches', JSON.stringify(branches));
    localStorage.setItem('erp_parties', JSON.stringify(parties));
    localStorage.setItem('erp_items', JSON.stringify(items));
    localStorage.setItem('erp_accounts', JSON.stringify(accounts));
    localStorage.setItem('erp_sales', JSON.stringify(sales));
    localStorage.setItem('erp_sales_returns', JSON.stringify(salesReturns));
    localStorage.setItem('erp_purchases', JSON.stringify(purchases));
    localStorage.setItem('erp_purchase_returns', JSON.stringify(purchaseReturns));
    localStorage.setItem('erp_vouchers', JSON.stringify(vouchers));
    localStorage.setItem('erp_daybooks', JSON.stringify(daybooks));
  }, [isHydrated, companies, branches, parties, items, accounts, sales, salesReturns, purchases, purchaseReturns, vouchers, daybooks]);

  const activeCompany = companies.find((c) => c.id === activeCompanyId) || companies[0] || initialCompanies[0];
  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0] || initialBranches[0];

  // Helper calculation for financial summary
  const companySales = sales.filter((s) => s.company_id === activeCompany.id);
  const companySalesReturns = salesReturns.filter((r) => r.company_id === activeCompany.id);
  const companyPurchases = purchases.filter((p) => p.company_id === activeCompany.id);
  const companyPurchaseReturns = purchaseReturns.filter((r) => r.company_id === activeCompany.id);
  const companyAccounts = accounts.filter((a) => a.company_id === activeCompany.id);
  const companyParties = parties.filter((p) => p.company_id === activeCompany.id);
  const companyItems = items.filter((i) => i.company_id === activeCompany.id);

  const totalSales = companySales.reduce((acc, s) => acc + s.grand_total, 0);
  const totalSalesReturns = companySalesReturns.reduce((acc, r) => acc + r.grand_total, 0);
  const netSales = totalSales - totalSalesReturns;

  const totalPurchases = companyPurchases.reduce((acc, p) => acc + p.grand_total, 0);
  const totalPurchaseReturns = companyPurchaseReturns.reduce((acc, r) => acc + r.grand_total, 0);
  const netPurchases = totalPurchases - totalPurchaseReturns;

  const totalCash = companyAccounts
    .filter((a) => a.type === 'CASH')
    .reduce((acc, a) => acc + a.current_balance, 0);

  const totalBank = companyAccounts
    .filter((a) => a.type === 'BANK')
    .reduce((acc, a) => acc + a.current_balance, 0);

  const totalCashAndBank = totalCash + totalBank;

  // Receivables: Positive balances of customers
  const totalReceivables = companyParties.reduce((acc, p) => {
    return p.current_balance > 0 ? acc + p.current_balance : acc;
  }, 0);

  // Payables: Negative balances of vendors (absolute value)
  const totalPayables = companyParties.reduce((acc, p) => {
    return p.current_balance < 0 ? acc + Math.abs(p.current_balance) : acc;
  }, 0);

  // Output Tax (GST on Sales - GST on Sales Return)
  const totalOutputTax =
    companySales.reduce((acc, s) => acc + s.total_tax, 0) -
    companySalesReturns.reduce((acc, r) => acc + r.total_tax, 0);

  // Input Tax Credit (ITC on Purchases - ITC reversed on Purchase Return)
  const totalInputTax =
    companyPurchases.reduce((acc, p) => acc + p.total_tax, 0) -
    companyPurchaseReturns.reduce((acc, r) => acc + r.total_tax, 0);

  const netTaxPayable = Math.max(0, totalOutputTax - totalInputTax);

  const lowStockCount = companyItems.filter((i) => i.current_stock <= i.reorder_level).length;
  const totalInventoryValuation = companyItems.reduce(
    (acc, i) => acc + i.current_stock * i.purchase_price,
    0
  );

  const financialSummary: FinancialSummary = {
    totalSales,
    totalSalesReturns,
    netSales,
    totalPurchases,
    totalPurchaseReturns,
    netPurchases,
    totalCash,
    totalBank,
    totalCashAndBank,
    totalReceivables,
    totalPayables,
    totalOutputTax,
    totalInputTax,
    netTaxPayable,
    lowStockCount,
    totalInventoryValuation,
  };

  // 1. ADD SALE:
  // - Decrement stock
  // - Increase customer balance (receivable) by balance_due
  // - Increase Bank/Cash account if paid_amount > 0
  const addSale = (saleData: Omit<SaleInvoice, 'id' | 'created_at'>) => {
    const newSaleId = `sale-${Date.now()}`;
    const newSale: SaleInvoice = {
      ...saleData,
      id: newSaleId,
      created_at: new Date().toISOString(),
    };

    // Update Stock (and remove sold serial numbers for SERIAL items)
    setItems((prevItems) =>
      prevItems.map((item) => {
        const soldItems = saleData.items.filter((si) => si.item_id === item.id);
        if (soldItems.length > 0) {
          const totalSoldQty = soldItems.reduce((sum, si) => sum + si.quantity, 0);
          const soldSerials = new Set(soldItems.flatMap((si) => si.serial_numbers || []));
          const remainingSerials =
            soldSerials.size > 0
              ? (item.serial_numbers || []).filter((sn) => !soldSerials.has(sn))
              : item.serial_numbers;
          return {
            ...item,
            current_stock: Math.max(0, item.current_stock - totalSoldQty),
            serial_numbers: remainingSerials,
          };
        }
        return item;
      })
    );

    // Update Customer Balance
    if (saleData.balance_due > 0) {
      setParties((prevParties) =>
        prevParties.map((pty) => {
          if (pty.id === saleData.customer_id) {
            return {
              ...pty,
              current_balance: pty.current_balance + saleData.balance_due,
            };
          }
          return pty;
        })
      );
    }

    // Update Cash/Bank account if immediate payment received
    if (saleData.paid_amount > 0 && saleData.payment_account_id) {
      setAccounts((prevAccs) =>
        prevAccs.map((acc) => {
          if (acc.id === saleData.payment_account_id) {
            return {
              ...acc,
              current_balance: acc.current_balance + saleData.paid_amount,
            };
          }
          return acc;
        })
      );

      // Create Receipt voucher automatically
      const newVoucher: Voucher = {
        id: `vch-${Date.now()}`,
        voucher_number: `RCP-${Date.now().toString().slice(-5)}`,
        company_id: saleData.company_id,
        branch_id: saleData.branch_id,
        voucher_type: 'RECEIPT',
        date: saleData.date,
        account_id: saleData.payment_account_id,
        account_name: accounts.find((a) => a.id === saleData.payment_account_id)?.name || 'Account',
        party_id: saleData.customer_id,
        party_name: saleData.customer_name,
        amount: saleData.paid_amount,
        payment_mode: 'UPI',
        narration: `Payment received for Invoice ${saleData.invoice_number}`,
        created_at: new Date().toISOString(),
      };
      setVouchers((prev) => [newVoucher, ...prev]);
    }

    setSales((prev) => [newSale, ...prev]);
  };

  // 2. ADD SALE RETURN (Credit Note):
  // - Restock items into inventory
  // - Reduce customer balance (if credited) or decrease Cash/Bank (if refunded)
  const addSaleReturn = (returnData: Omit<SaleReturn, 'id' | 'created_at'>) => {
    const newReturnId = `sret-${Date.now()}`;
    const newReturn: SaleReturn = {
      ...returnData,
      id: newReturnId,
      created_at: new Date().toISOString(),
    };

    // Restock items
    setItems((prevItems) =>
      prevItems.map((item) => {
        const retItem = returnData.items.find((ri) => ri.item_id === item.id);
        if (retItem) {
          return {
            ...item,
            current_stock: item.current_stock + retItem.quantity,
          };
        }
        return item;
      })
    );

    // Adjust Customer balance or Refund account
    if (returnData.refund_status === 'CREDITED_TO_ACCOUNT') {
      setParties((prevParties) =>
        prevParties.map((pty) => {
          if (pty.id === returnData.customer_id) {
            return {
              ...pty,
              current_balance: pty.current_balance - returnData.grand_total,
            };
          }
          return pty;
        })
      );
    } else if (returnData.refund_account_id) {
      setAccounts((prevAccs) =>
        prevAccs.map((acc) => {
          if (acc.id === returnData.refund_account_id) {
            return {
              ...acc,
              current_balance: acc.current_balance - returnData.grand_total,
            };
          }
          return acc;
        })
      );
    }

    setSalesReturns((prev) => [newReturn, ...prev]);
  };

  // 3. ADD PURCHASE:
  // - Increment stock
  // - Increase vendor payable balance (make balance more negative)
  // - Decrease Bank/Cash if paid
  const addPurchase = (purchaseData: Omit<PurchaseBill, 'id' | 'created_at'>) => {
    const newPurId = `pur-${Date.now()}`;
    const newPurchase: PurchaseBill = {
      ...purchaseData,
      id: newPurId,
      created_at: new Date().toISOString(),
    };

    // Increment stock (and add purchased serial numbers for SERIAL items)
    setItems((prevItems) =>
      prevItems.map((item) => {
        const purItems = purchaseData.items.filter((pi) => pi.item_id === item.id);
        if (purItems.length > 0) {
          const totalPurQty = purItems.reduce((sum, pi) => sum + pi.quantity, 0);
          const incomingSerials = purItems.flatMap((pi) => pi.serial_numbers || []);
          const mergedSerials =
            incomingSerials.length > 0
              ? Array.from(new Set([...(item.serial_numbers || []), ...incomingSerials]))
              : item.serial_numbers;
          return {
            ...item,
            current_stock: item.current_stock + totalPurQty,
            purchase_price: purItems[purItems.length - 1].unit_price, // Update latest purchase cost
            serial_numbers: mergedSerials,
          };
        }
        return item;
      })
    );

    // Update Vendor balance (more negative = more payable)
    if (purchaseData.balance_due > 0) {
      setParties((prevParties) =>
        prevParties.map((pty) => {
          if (pty.id === purchaseData.vendor_id) {
            return {
              ...pty,
              current_balance: pty.current_balance - purchaseData.balance_due,
            };
          }
          return pty;
        })
      );
    }

    // Deduct Cash/Bank if paid
    if (purchaseData.paid_amount > 0 && purchaseData.payment_account_id) {
      setAccounts((prevAccs) =>
        prevAccs.map((acc) => {
          if (acc.id === purchaseData.payment_account_id) {
            return {
              ...acc,
              current_balance: acc.current_balance - purchaseData.paid_amount,
            };
          }
          return acc;
        })
      );

      // Create Payment voucher automatically
      const newVoucher: Voucher = {
        id: `vch-${Date.now()}`,
        voucher_number: `PAY-${Date.now().toString().slice(-5)}`,
        company_id: purchaseData.company_id,
        branch_id: purchaseData.branch_id,
        voucher_type: 'PAYMENT',
        date: purchaseData.date,
        account_id: purchaseData.payment_account_id,
        account_name: accounts.find((a) => a.id === purchaseData.payment_account_id)?.name || 'Account',
        party_id: purchaseData.vendor_id,
        party_name: purchaseData.vendor_name,
        amount: purchaseData.paid_amount,
        payment_mode: 'NEFT_RTGS',
        narration: `Payment made for Purchase Bill ${purchaseData.bill_number}`,
        created_at: new Date().toISOString(),
      };
      setVouchers((prev) => [newVoucher, ...prev]);
    }

    setPurchases((prev) => [newPurchase, ...prev]);
  };

  const updatePurchase = (id: string, updatedFields: Partial<PurchaseBill>) => {
    setPurchases((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedFields } : p))
    );
  };

  const deletePurchase = (id: string) => {
    setPurchases((prev) => prev.filter((p) => p.id !== id));
  };

  const updateSale = (id: string, updatedFields: Partial<SaleInvoice>) => {
    setSales((prev) => prev.map((s) => (s.id === id ? { ...s, ...updatedFields } : s)));
  };

  const deleteSale = (id: string) => {
    setSales((prev) => prev.filter((s) => s.id !== id));
  };

  const updateSaleReturn = (id: string, updatedFields: Partial<SaleReturn>) => {
    setSalesReturns((prev) => prev.map((r) => (r.id === id ? { ...r, ...updatedFields } : r)));
  };

  const deleteSaleReturn = (id: string) => {
    setSalesReturns((prev) => prev.filter((r) => r.id !== id));
  };

  const updatePurchaseReturn = (id: string, updatedFields: Partial<PurchaseReturn>) => {
    setPurchaseReturns((prev) => prev.map((r) => (r.id === id ? { ...r, ...updatedFields } : r)));
  };

  const deletePurchaseReturn = (id: string) => {
    setPurchaseReturns((prev) => prev.filter((r) => r.id !== id));
  };

  const updateVoucher = (id: string, updatedFields: Partial<Voucher>) => {
    setVouchers((prev) => prev.map((v) => (v.id === id ? { ...v, ...updatedFields } : v)));
  };

  const deleteVoucher = (id: string) => {
    setVouchers((prev) => prev.filter((v) => v.id !== id));
  };

  // 4. ADD PURCHASE RETURN (Debit Note):
  // - Deduct stock from inventory
  // - Reduce vendor payable balance (make balance less negative) or add to Cash/Bank
  const addPurchaseReturn = (returnData: Omit<PurchaseReturn, 'id' | 'created_at'>) => {
    const newReturnId = `pret-${Date.now()}`;
    const newReturn: PurchaseReturn = {
      ...returnData,
      id: newReturnId,
      created_at: new Date().toISOString(),
    };

    // Deduct stock
    setItems((prevItems) =>
      prevItems.map((item) => {
        const retItem = returnData.items.find((ri) => ri.item_id === item.id);
        if (retItem) {
          return {
            ...item,
            current_stock: Math.max(0, item.current_stock - retItem.quantity),
          };
        }
        return item;
      })
    );

    // Adjust Vendor balance
    if (returnData.adjustment_status === 'DEBITED_TO_ACCOUNT') {
      setParties((prevParties) =>
        prevParties.map((pty) => {
          if (pty.id === returnData.vendor_id) {
            return {
              ...pty,
              current_balance: pty.current_balance + returnData.grand_total,
            };
          }
          return pty;
        })
      );
    } else if (returnData.adjustment_account_id) {
      setAccounts((prevAccs) =>
        prevAccs.map((acc) => {
          if (acc.id === returnData.adjustment_account_id) {
            return {
              ...acc,
              current_balance: acc.current_balance + returnData.grand_total,
            };
          }
          return acc;
        })
      );
    }

    setPurchaseReturns((prev) => [newReturn, ...prev]);
  };

  // 5. ADD VOUCHER (Payment / Receipt / Contra):
  const addVoucher = (voucherData: Omit<Voucher, 'id' | 'created_at'>) => {
    const newVoucher: Voucher = {
      ...voucherData,
      id: `vch-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    if (voucherData.voucher_type === 'PAYMENT') {
      // Deduct from Account
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === voucherData.account_id
            ? { ...acc, current_balance: acc.current_balance - voucherData.amount }
            : acc
        )
      );
      // Reduce party payable (if vendor) or increase party receivable (if customer)
      if (voucherData.party_id) {
        setParties((prev) =>
          prev.map((p) =>
            p.id === voucherData.party_id
              ? { ...p, current_balance: p.current_balance + voucherData.amount }
              : p
          )
        );
      }
    } else if (voucherData.voucher_type === 'RECEIPT') {
      // Add to Account
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === voucherData.account_id
            ? { ...acc, current_balance: acc.current_balance + voucherData.amount }
            : acc
        )
      );
      // Reduce party receivable
      if (voucherData.party_id) {
        setParties((prev) =>
          prev.map((p) =>
            p.id === voucherData.party_id
              ? { ...p, current_balance: p.current_balance - voucherData.amount }
              : p
          )
        );
      }
    } else if (voucherData.voucher_type === 'CONTRA' && voucherData.to_account_id) {
      // Deduct from source account, Add to target account
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id === voucherData.account_id) {
            return { ...acc, current_balance: acc.current_balance - voucherData.amount };
          }
          if (acc.id === voucherData.to_account_id) {
            return { ...acc, current_balance: acc.current_balance + voucherData.amount };
          }
          return acc;
        })
      );
    }

    setVouchers((prev) => [newVoucher, ...prev]);
  };

  // Master helpers
  const addItem = (itemData: Omit<Item, 'id'>) => {
    const newItem: Item = { ...itemData, id: `itm-${Date.now()}` };
    setItems((prev) => [newItem, ...prev]);
  };

  const updateItem = (id: string, updated: Partial<Item>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
  };

  const addParty = (partyData: Omit<Party, 'id'>) => {
    const newParty: Party = { ...partyData, id: `pty-${Date.now()}` };
    setParties((prev) => [newParty, ...prev]);
  };

  const updateParty = (id: string, updated: Partial<Party>) => {
    setParties((prev) => prev.map((party) => (party.id === id ? { ...party, ...updated } : party)));
  };

  const addCompany = (compData: Omit<Company, 'id'>) => {
    const newComp: Company = { ...compData, id: `comp-${Date.now()}` };
    setCompanies((prev) => [...prev, newComp]);
  };

  const addBranch = (branchData: Omit<Branch, 'id'>) => {
    const newBranch: Branch = { ...branchData, id: `branch-${Date.now()}` };
    setBranches((prev) => [...prev, newBranch]);
  };

  const addAccount = (accData: Omit<BankCashAccount, 'id'>) => {
    const newAcc: BankCashAccount = { ...accData, id: `acc-${Date.now()}` };
    setAccounts((prev) => [...prev, newAcc]);
  };

  const addDaybook = (dbData: Omit<Daybook, 'id'>) => {
    const newDb: Daybook = { ...dbData, id: `db-${Date.now()}` };
    setDaybooks((prev) => [...prev, newDb]);
  };

  const updateDaybook = (id: string, updates: Partial<Daybook>) => {
    setDaybooks((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));
  };

  const deleteDaybook = (id: string) => {
    setDaybooks((prev) => prev.filter((d) => d.id !== id));
  };

  const resetToSampleData = () => {
    setCompanies(initialCompanies);
    setBranches(initialBranches);
    setParties(initialParties);
    setItems(initialItems);
    setAccounts(initialAccounts);
    setSales(initialSales);
    setSalesReturns(initialSalesReturns);
    setPurchases(initialPurchases);
    setPurchaseReturns(initialPurchaseReturns);
    setVouchers(initialVouchers);
    setDaybooks(initialDaybooks);
  };

  return (
    <ERPContext.Provider
      value={{
        activeTab,
        setActiveTab,
        companies,
        activeCompany,
        setActiveCompanyId,
        branches,
        activeBranch,
        setActiveBranchId,
        parties,
        items,
        sales,
        salesReturns,
        purchases,
        purchaseReturns,
        accounts,
        vouchers,
        daybooks,
        financialSummary,
        addSale,
        updateSale,
        deleteSale,
        addSaleReturn,
        updateSaleReturn,
        deleteSaleReturn,
        addPurchase,
        updatePurchase,
        deletePurchase,
        addPurchaseReturn,
        updatePurchaseReturn,
        deletePurchaseReturn,
        addVoucher,
        updateVoucher,
        deleteVoucher,
        addItem,
        updateItem,
        addParty,
        updateParty,
        addCompany,
        addBranch,
        addAccount,
        addDaybook,
        updateDaybook,
        deleteDaybook,
        resetToSampleData,
      }}
    >
      {children}
    </ERPContext.Provider>
  );
}

export function useERP() {
  const context = useContext(ERPContext);
  if (!context) {
    throw new Error('useERP must be used within an ERPProvider');
  }
  return context;
}
