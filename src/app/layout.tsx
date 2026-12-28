import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { ERPProvider } from '@/context/ERPContext';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
});

export const metadata: Metadata = {
  title: 'PR ERP | Commercial GST, Billing, Banking & Inventory Suite',
  description:
    'Full-featured enterprise ERP managing Sales Invoices, Purchase Bills, Returns, Cash & Bank Ledgers, and Realtime Business Analytics.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} font-sans h-full antialiased`}
    >
      <body className="min-h-full bg-[#e8ecf1] text-slate-800 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
        <ERPProvider>{children}</ERPProvider>
      </body>
    </html>
  );
}
