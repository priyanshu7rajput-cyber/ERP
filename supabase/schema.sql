-- ========================================================
-- PRODUCTION ERP & ACCOUNTING SYSTEM (SUPABASE / POSTGRESQL)
-- Includes: Multi-Company, Multi-Branch, Indian GST,
-- Purchase, Purchase Return, Sales, Sales Return, Cash & Bank
-- ========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. COMPANIES TABLE
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    legal_name VARCHAR(255) NOT NULL,
    gstin VARCHAR(15) NOT NULL UNIQUE,
    state VARCHAR(100) NOT NULL,
    state_code VARCHAR(2) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    currency VARCHAR(10) DEFAULT 'INR',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. BRANCHES TABLE (Multi-Branch Support)
CREATE TABLE IF NOT EXISTS branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    gstin VARCHAR(15),
    state VARCHAR(100) NOT NULL,
    state_code VARCHAR(2) NOT NULL,
    address TEXT,
    phone VARCHAR(20),
    is_main BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(company_id, code)
);

-- 3. PARTIES (CUSTOMERS & VENDORS)
CREATE TABLE IF NOT EXISTS parties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('CUSTOMER', 'VENDOR', 'BOTH')),
    name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    gstin VARCHAR(15),
    state VARCHAR(100) NOT NULL,
    state_code VARCHAR(2) NOT NULL,
    address TEXT,
    opening_balance DECIMAL(15, 2) DEFAULT 0.00, -- Positive = Receivable, Negative = Payable
    current_balance DECIMAL(15, 2) DEFAULT 0.00,
    credit_limit DECIMAL(15, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. ITEMS / PRODUCTS MASTER
CREATE TABLE IF NOT EXISTS items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL,
    barcode VARCHAR(100),
    hsn_code VARCHAR(10) NOT NULL,
    category VARCHAR(100) NOT NULL,
    unit VARCHAR(20) DEFAULT 'PCS',
    purchase_price DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    selling_price DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    gst_rate DECIMAL(5, 2) NOT NULL DEFAULT 18.00, -- 0, 5, 12, 18, 28
    current_stock DECIMAL(12, 3) NOT NULL DEFAULT 0.000,
    reorder_level DECIMAL(12, 3) NOT NULL DEFAULT 10.000,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(company_id, sku)
);

-- 5. CASH & BANK ACCOUNTS
CREATE TABLE IF NOT EXISTS bank_cash_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('CASH', 'BANK')),
    account_number VARCHAR(50),
    bank_name VARCHAR(100),
    ifsc_code VARCHAR(20),
    branch_name VARCHAR(100),
    current_balance DECIMAL(15, 2) DEFAULT 0.00,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. SALES INVOICES
CREATE TABLE IF NOT EXISTS sale_invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    customer_id UUID NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
    invoice_number VARCHAR(50) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL,
    subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_discount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_cgst DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_sgst DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_igst DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_tax DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    round_off DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    grand_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    paid_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    balance_due DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'UNPAID' CHECK (payment_status IN ('PAID', 'PARTIAL', 'UNPAID')),
    payment_account_id UUID REFERENCES bank_cash_accounts(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(company_id, invoice_number)
);

-- 7. SALES INVOICE ITEMS
CREATE TABLE IF NOT EXISTS sale_invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sale_invoice_id UUID NOT NULL REFERENCES sale_invoices(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
    quantity DECIMAL(12, 3) NOT NULL,
    unit_price DECIMAL(15, 2) NOT NULL,
    discount_percent DECIMAL(5, 2) DEFAULT 0.00,
    discount_amount DECIMAL(15, 2) DEFAULT 0.00,
    taxable_amount DECIMAL(15, 2) NOT NULL,
    gst_rate DECIMAL(5, 2) NOT NULL,
    cgst_amount DECIMAL(15, 2) DEFAULT 0.00,
    sgst_amount DECIMAL(15, 2) DEFAULT 0.00,
    igst_amount DECIMAL(15, 2) DEFAULT 0.00,
    total_amount DECIMAL(15, 2) NOT NULL
);

-- 8. SALES RETURNS (CREDIT NOTES)
CREATE TABLE IF NOT EXISTS sale_returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    customer_id UUID NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
    original_invoice_id UUID REFERENCES sale_invoices(id) ON DELETE SET NULL,
    return_number VARCHAR(50) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_tax DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    grand_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    reason TEXT,
    refund_status VARCHAR(50) NOT NULL DEFAULT 'CREDITED_TO_ACCOUNT',
    refund_account_id UUID REFERENCES bank_cash_accounts(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(company_id, return_number)
);

-- 9. SALES RETURN ITEMS
CREATE TABLE IF NOT EXISTS sale_return_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sale_return_id UUID NOT NULL REFERENCES sale_returns(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
    quantity DECIMAL(12, 3) NOT NULL,
    unit_price DECIMAL(15, 2) NOT NULL,
    taxable_amount DECIMAL(15, 2) NOT NULL,
    gst_rate DECIMAL(5, 2) NOT NULL,
    total_amount DECIMAL(15, 2) NOT NULL
);

-- 10. PURCHASE BILLS
CREATE TABLE IF NOT EXISTS purchase_bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    vendor_id UUID NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
    bill_number VARCHAR(50) NOT NULL, -- Vendor invoice #
    voucher_number VARCHAR(50) NOT NULL, -- Internal #
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL,
    subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_discount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_cgst DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_sgst DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_igst DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_tax DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    round_off DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    grand_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    paid_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    balance_due DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'UNPAID' CHECK (payment_status IN ('PAID', 'PARTIAL', 'UNPAID')),
    payment_account_id UUID REFERENCES bank_cash_accounts(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 11. PURCHASE BILL ITEMS
CREATE TABLE IF NOT EXISTS purchase_bill_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    purchase_bill_id UUID NOT NULL REFERENCES purchase_bills(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
    quantity DECIMAL(12, 3) NOT NULL,
    unit_price DECIMAL(15, 2) NOT NULL,
    discount_percent DECIMAL(5, 2) DEFAULT 0.00,
    discount_amount DECIMAL(15, 2) DEFAULT 0.00,
    taxable_amount DECIMAL(15, 2) NOT NULL,
    gst_rate DECIMAL(5, 2) NOT NULL,
    cgst_amount DECIMAL(15, 2) DEFAULT 0.00,
    sgst_amount DECIMAL(15, 2) DEFAULT 0.00,
    igst_amount DECIMAL(15, 2) DEFAULT 0.00,
    total_amount DECIMAL(15, 2) NOT NULL
);

-- 12. PURCHASE RETURNS (DEBIT NOTES)
CREATE TABLE IF NOT EXISTS purchase_returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    vendor_id UUID NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
    original_bill_id UUID REFERENCES purchase_bills(id) ON DELETE SET NULL,
    return_number VARCHAR(50) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_tax DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    grand_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    reason TEXT,
    adjustment_status VARCHAR(50) NOT NULL DEFAULT 'DEBITED_TO_ACCOUNT',
    adjustment_account_id UUID REFERENCES bank_cash_accounts(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(company_id, return_number)
);

-- 13. PURCHASE RETURN ITEMS
CREATE TABLE IF NOT EXISTS purchase_return_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    purchase_return_id UUID NOT NULL REFERENCES purchase_returns(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
    quantity DECIMAL(12, 3) NOT NULL,
    unit_price DECIMAL(15, 2) NOT NULL,
    taxable_amount DECIMAL(15, 2) NOT NULL,
    gst_rate DECIMAL(5, 2) NOT NULL,
    total_amount DECIMAL(15, 2) NOT NULL
);

-- 14. CASH & BANK VOUCHERS (PAYMENT / RECEIPT / CONTRA)
CREATE TABLE IF NOT EXISTS vouchers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    voucher_number VARCHAR(50) NOT NULL,
    voucher_type VARCHAR(20) NOT NULL CHECK (voucher_type IN ('PAYMENT', 'RECEIPT', 'CONTRA')),
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    account_id UUID NOT NULL REFERENCES bank_cash_accounts(id) ON DELETE RESTRICT,
    to_account_id UUID REFERENCES bank_cash_accounts(id) ON DELETE RESTRICT,
    party_id UUID REFERENCES parties(id) ON DELETE SET NULL,
    amount DECIMAL(15, 2) NOT NULL,
    payment_mode VARCHAR(20) NOT NULL CHECK (payment_mode IN ('CASH', 'NEFT_RTGS', 'CHEQUE', 'UPI')),
    reference_no VARCHAR(100),
    narration TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(company_id, voucher_number)
);

-- INDEXES FOR FAST REPORTING
CREATE INDEX IF NOT EXISTS idx_sale_invoices_company_date ON sale_invoices(company_id, date);
CREATE INDEX IF NOT EXISTS idx_purchase_bills_company_date ON purchase_bills(company_id, date);
CREATE INDEX IF NOT EXISTS idx_vouchers_company_date ON vouchers(company_id, date);
CREATE INDEX IF NOT EXISTS idx_parties_company_type ON parties(company_id, type);
CREATE INDEX IF NOT EXISTS idx_items_company_sku ON items(company_id, sku);
