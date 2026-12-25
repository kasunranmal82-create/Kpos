'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Lang = 'en' | 'si';

type Dict = Record<string, { en: string; si: string }>;

const TRANSLATIONS: Dict = {
  // Brand & Common
  appName: { en: 'K POS', si: 'K POS' },
  tagline: {
    en: 'Next-Gen Cloud & Offline POS for Sri Lankan Shops',
    si: 'ශ්‍රී ලංකාවේ ව්‍යාපාර සඳහා නවීන Cloud සහ Offline POS පද්ධතිය',
  },
  login: { en: 'Sign In', si: 'ඇතුළු වන්න' },
  register: { en: 'Register Shop', si: 'වෙළඳසැල ලියාපදිංචි කරන්න' },
  logout: { en: 'Sign Out', si: 'ඉවත් වන්න' },
  save: { en: 'Save', si: 'සුරකින්න' },
  cancel: { en: 'Cancel', si: 'අවලංගු කරන්න' },
  delete: { en: 'Delete', si: 'මකන්න' },
  edit: { en: 'Edit', si: 'සංස්කරණය' },
  add: { en: 'Add', si: 'එකතු කරන්න' },
  search: { en: 'Search...', si: 'සොයන්න...' },
  actions: { en: 'Actions', si: 'ක්‍රියා' },
  status: { en: 'Status', si: 'තත්ත්වය' },
  total: { en: 'Total', si: 'එකතුව' },
  subtotal: { en: 'Subtotal', si: 'උප එකතුව' },
  discount: { en: 'Discount', si: 'වට්ටම්' },
  tax: { en: 'Tax / VAT', si: 'බදු / VAT' },
  loading: { en: 'Loading...', si: 'පූරණය වෙමින්...' },
  online: { en: 'Online', si: 'අන්තර්ජාලය ඇත' },
  offline: { en: 'Offline Mode', si: 'Offline මාදිලිය' },
  syncNow: { en: 'Sync Now', si: 'දැන් සමමුහුර්ත කරන්න' },
  exportCsv: { en: 'Export CSV', si: 'CSV බාගන්න' },
  print: { en: 'Print Receipt', si: 'රිසිට්පත මුද්‍රණය' },
  all: { en: 'All', si: 'සියල්ල' },
  active: { en: 'Active', si: 'සක්‍රියයි' },
  pending: { en: 'Pending', si: 'පොරොත්තු' },
  suspended: { en: 'Suspended', si: 'අත්හිටුවා ඇත' },
  expired: { en: 'Expired', si: 'කල් ඉකුත් වී ඇත' },
  approved: { en: 'Approved', si: 'අනුමතයි' },
  rejected: { en: 'Rejected', si: 'ප්‍රතික්ෂේපිතයි' },

  // Navigation
  navDashboard: { en: 'Dashboard', si: 'ප්‍රධාන පුවරුව' },
  navPos: { en: 'POS Billing', si: 'බිල් දැමීම (POS)' },
  navProducts: { en: 'Inventory', si: 'තොග කළමනාකරණය' },
  navSales: { en: 'Sales & COD', si: 'විකුණුම් සහ COD' },
  navCustomers: { en: 'Customers & Credit', si: 'පාරිභෝගිකයින් සහ ණය' },
  navSuppliers: { en: 'Suppliers & GRN', si: 'සැපයුම්කරුවන් සහ GRN' },
  navExpenses: { en: 'Expenses', si: 'වියදම්' },
  navReports: { en: 'Reports & Profit', si: 'වාර්තා සහ ලාභය' },
  navStaff: { en: 'Staff & Roles', si: 'කාර්ය මණ්ඩලය' },
  navSettings: { en: 'Settings & Billing', si: 'සැකසුම් සහ ගෙවීම්' },
  navAdmin: { en: 'Super Admin', si: 'ප්‍රධාන පාලක පුවරුව' },

  // Landing Page
  heroBadge: {
    en: 'Built for 2,000+ Sri Lankan Shops • EN & සිංහල',
    si: 'ලංකාවේ වෙළඳසැල් 2,000+ ක් සඳහා • EN & සිංහල',
  },
  heroTitle: {
    en: 'Run Your Entire Shop Smarter with',
    si: 'ඔබේ ව්‍යාපාරයේ සියලු වැඩ පහසුවෙන් කරගන්න',
  },
  heroSub: {
    en: 'Fast phone & desktop billing, barcode scanning, offline auto-sync, Customer Credit (Khata), COD delivery tracking, GRN stock-in, expenses & real net profit reports — all in one beautiful system.',
    si: 'දුරකථනයෙන් හා පරිගණකයෙන් වේගවත් බිල් දැමීම, බාර්කෝඩ් ස්කෑන්, ඉන්ටර්නෙට් නැතිව බිල් දැමීම (Offline Sync), ණය පොත (Khata), COD ඇණවුම්, තොග සහ වියදම් වාර්තා — සියල්ල එකම පද්ධතියකින්.',
  },
  getStarted: { en: 'Start Free Trial', si: 'නොමිලේ ආරම්භ කරන්න' },
  openDemoLogin: { en: 'Sign In to Dashboard', si: 'පද්ධතියට ඇතුළු වන්න' },

  // Dashboard
  todaySales: { en: "Today's Sales", si: 'අද විකුණුම්' },
  todayProfit: { en: "Today's Net Profit", si: 'අද ශුද්ධ ලාභය' },
  totalProducts: { en: 'Total Products', si: 'මුළු භාණ්ඩ' },
  lowStockAlerts: { en: 'Low Stock Alerts', si: 'අඩු තොග අනතුරු ඇඟවීම්' },
  pendingCredit: { en: 'Customer Credit Due', si: 'අයවිය යුතු ණය මුදල' },
  todayExpenses: { en: "Today's Expenses", si: 'අද වියදම්' },
  recentSales: { en: 'Recent Sales', si: 'මෑත කාලීන විකුණුම්' },
  topSelling: { en: 'Top Selling Items', si: 'වැඩියෙන්ම අලෙවි වූ භාණ්ඩ' },
  revenueTrend: { en: 'Sales & Profit Trend (Last 7 Days)', si: 'විකුණුම් සහ ලාභ ප්‍රවණතාව (දින 7)' },

  // POS Billing
  scanBarcode: { en: 'Scan barcode or search product...', si: 'බාර්කෝඩ් ස්කෑන් කරන්න හෝ භාණ්ඩය සොයන්න...' },
  cart: { en: 'Current Bill', si: 'වත්මන් බිල' },
  emptyCart: { en: 'Tap a product or scan barcode to start billing', si: 'බිල ආරම්භ කිරීමට භාණ්ඩයක් තෝරන්න' },
  clearCart: { en: 'Clear Bill', si: 'බිල හිස් කරන්න' },
  checkout: { en: 'Complete Sale', si: 'බිල සම්පූර්ණ කරන්න' },
  payMethod: { en: 'Payment Method', si: 'ගෙවීමේ ක්‍රමය' },
  cash: { en: 'Cash', si: 'මුදල් (Cash)' },
  card: { en: 'Card', si: 'කාඩ් (Card)' },
  credit: { en: 'Credit (Khata)', si: 'ණයට (Credit)' },
  cod: { en: 'Cash on Delivery', si: 'COD (බෙදාහැරීම)' },
  bank: { en: 'Bank Transfer', si: 'බැංකු හුවමාරුව' },
  paidAmount: { en: 'Amount Received', si: 'ලැබුණු මුදල' },
  changeDue: { en: 'Balance / Change', si: 'ඉතිරි මුදල' },
  selectCustomer: { en: 'Select Customer (Optional)', si: 'පාරිභෝගිකයා තෝරන්න (විකල්ප)' },
  billDiscount: { en: 'Bill Discount (LKR)', si: 'බිල් වට්ටම (රු.)' },
  saleSuccess: { en: 'Sale completed successfully!', si: 'විකුණුම සාර්ථකයි!' },
  offlineSaved: {
    en: 'Saved offline! Will auto-sync when internet returns.',
    si: 'Offline සුරකින ලදී! අන්තර්ජාලය ලැබුණු විට ස්වයංක්‍රීයව යැවේ.',
  },

  // Products
  addProduct: { en: 'Add Product', si: 'නව භාණ්ඩයක්' },
  productName: { en: 'Product Name (EN)', si: 'භාණ්ඩයේ නම (EN)' },
  productNameSi: { en: 'Product Name (සිංහල)', si: 'භාණ්ඩයේ නම (සිංහල)' },
  category: { en: 'Category', si: 'වර්ගය' },
  sku: { en: 'SKU / Code', si: 'SKU කේතය' },
  barcode: { en: 'Barcode', si: 'බාර්කෝඩ්' },
  costPrice: { en: 'Cost Price', si: 'ගත් මිල' },
  sellPrice: { en: 'Selling Price', si: 'විකුණුම් මිල' },
  stockQty: { en: 'Stock Qty', si: 'තොග ප්‍රමාණය' },
  minStock: { en: 'Low Stock Alert At', si: 'අඩු තොග සීමාව' },
  unit: { en: 'Unit', si: 'ඒකකය' },
  expiryDate: { en: 'Expiry Date', si: 'කල් ඉකුත් වන දිනය' },

  // Auth
  username: { en: 'Username', si: 'පරිශීලක නාමය' },
  password: { en: 'Password', si: 'මුරපදය' },
  shopName: { en: 'Shop Name', si: 'වෙළඳසැලේ නම' },
  ownerName: { en: 'Owner Full Name', si: 'හිමිකරුගේ සම්පූර්ණ නම' },
  phone: { en: 'Phone Number', si: 'දුරකථන අංකය' },
  industry: { en: 'Business Type', si: 'ව්‍යාපාර වර්ගය' },
  selectPlan: { en: 'Select Plan', si: 'පැකේජය තෝරන්න' },
  bankDetails: { en: 'Bank Transfer Details', si: 'බැංකු ගෙවීම් විස්තර' },
  bankRef: { en: 'Transfer Reference / Slip No', si: 'ගෙවීම් රිසිට් / Ref අංකය' },

  // Super Admin
  totalShops: { en: 'Total Shops', si: 'මුළු වෙළඳසැල්' },
  activeShops: { en: 'Active Shops', si: 'සක්‍රිය වෙළඳසැල්' },
  pendingPayments: { en: 'Pending Payments', si: 'පරීක්ෂා කළ යුතු ගෙවීම්' },
  totalRevenue: { en: 'Total Revenue Earned', si: 'මුළු උපයාගත් ආදායම' },
  grantAccess: { en: 'Approve / Activate', si: 'අනුමත / සක්‍රිය කරන්න' },
  suspendAccess: { en: 'Suspend', si: 'අත්හිටුවන්න' },
  extendDays: { en: '+30 Days', si: '+දින 30' },
  updateBankDetails: { en: 'Save Bank & Pricing Settings', si: 'බැංකු සහ මිල සැකසුම් සුරකින්න' },
};

interface I18nContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: keyof typeof TRANSLATIONS | string) => string;
}

const I18nContext = createContext<I18nContextType>({
  lang: 'en',
  setLang: () => {},
  t: (key) => String(key),
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    const saved = localStorage.getItem('kpos_lang');
    if (saved === 'si' || saved === 'en') {
      setLangState(saved);
    }
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem('kpos_lang', l);
  };

  const t = (key: string): string => {
    const entry = TRANSLATIONS[key];
    if (!entry) return key;
    return entry[lang] || entry.en;
  };

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
