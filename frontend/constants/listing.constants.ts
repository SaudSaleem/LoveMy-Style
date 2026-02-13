/**
 * Listing Configuration Constants
 * 
 * This file contains all the constants used across the application for listings,
 * categories, subcategories, and pricing configuration.
 */

// =============================================================================
// PRICING CONFIGURATION
// =============================================================================

export const CURRENCY = "GBP";
export const CURRENCY_SYMBOL = "£";
export const COMMISSION_PERCENTAGE = 20;

export const PRICING_CONFIG = {
  MIN_PRICE: 0,
  MAX_PRICE: 5000,
  DEFAULT_MIN: 0,
  DEFAULT_MAX: 500,
  CURRENCY: "GBP",
  CURRENCY_SYMBOL: "£",
} as const;

// =============================================================================
// LISTING TYPES
// =============================================================================

export const LISTING_TYPES = [
  { value: "hourly", label: "Hourly Booking" },
  { value: "per_person", label: "Booking per person" },
  // { value: "retainer_half", label: "1/2 Day Retainer" },
  // { value: "retainer_full", label: "Full Day Retainer" },
] as const;

// Transaction process aliases
export const TRANSACTION_PROCESS_ALIASES = {
  HOURLY: "default-booking/release-1",
  // Add other aliases as needed
} as const;

// Unit types
export const UNIT_TYPES = {
  HOUR: "hour",
  // Add other unit types as needed
} as const;

// Listing type configuration
export const LISTING_TYPE_CONFIG = {
  hourly: {
    priceVariationsEnabled: false,
    transactionProcessAlias: TRANSACTION_PROCESS_ALIASES.HOURLY,
    unitType: UNIT_TYPES.HOUR,
  },
  per_person: {
    priceVariationsEnabled: undefined,
    transactionProcessAlias: undefined,
    unitType: undefined,
  },
  retainer_half: {
    priceVariationsEnabled: undefined,
    transactionProcessAlias: undefined,
    unitType: undefined,
  },
  retainer_full: {
    priceVariationsEnabled: undefined,
    transactionProcessAlias: undefined,
    unitType: undefined,
  },
} as const;

export type ListingTypeValue = typeof LISTING_TYPES[number]["value"];

/**
 * Get the price suffix text based on listing type
 */
export const getPriceSuffix = (listingType: string): string => {
  switch (listingType) {
    case "hourly":
      return "per hour";
    case "per_person":
      return "per person";
    case "retainer_half":
      return "for 1/2 day";
    case "retainer_full":
      return "per day";
    default:
      return "per hour";
  }
};

// =============================================================================
// CATEGORIES
// =============================================================================

export const CATEGORIES = [
  {
    value: "executive-strategy",
    label: "Executive & Strategy",
    displayLabel: "Executive Strategy",
  },
  {
    value: "brand-product-creative",
    label: "Brand, Product & Creative",
    displayLabel: "Brand & Creative",
  },
  {
    value: "sales-channel-management",
    label: "Sales & Channel Management",
    displayLabel: "Sales & Channel",
  },
  {
    value: "marketing-brand-growth-pr",
    label: "Marketing, Brand Growth & PR",
    displayLabel: "Marketing & PR",
  },
  {
    value: "finance-admin-commercial",
    label: "Finance, Admin & Commercial",
    displayLabel: "Finance & Admin",
  },
  {
    value: "people-culture-esg",
    label: "People, Culture & ESG",
    displayLabel: "People & Culture",
  },
  {
    value: "technology-data",
    label: "Technology & Data",
    displayLabel: "Technology",
  },
  {
    value: "emerging-departments",
    label: "Emerging Departments",
    displayLabel: "Emerging Departments",
  },
] as const;

export type CategoryValue = typeof CATEGORIES[number]["value"];

// Create a map for easy lookups
export const CATEGORY_MAP = new Map(
  CATEGORIES.map((cat) => [cat.value, cat])
);

// =============================================================================
// SUBCATEGORIES
// =============================================================================

export const SUBCATEGORIES = {
  "executive-strategy": [
    { value: "ceo", label: "Chief Executive Officer (CEO)" },
    { value: "cfo", label: "Chief Financial Officer (CFO)" },
    { value: "cpo", label: "Chief Product Officer (CPO)" },
    { value: "coo", label: "Chief Operations Officer (COO)" },
    { value: "cto", label: "Chief Technology Officer (CTO)" },
    { value: "cmo", label: "Chief Marketing Officer (CMO)" },
    { value: "cso", label: "Chief Strategy Officer (CSO)" },
  ],
  "brand-product-creative": [
    { value: "brand-director", label: "Brand Director" },
    { value: "creative-director", label: "Creative Director" },
    { value: "product-manager", label: "Product Manager" },
    { value: "design-lead", label: "Design Lead" },
    { value: "ux-ui-designer", label: "UX/UI Designer" },
  ],
  "sales-channel-management": [
    { value: "sales-director", label: "Sales Director" },
    { value: "business-development", label: "Business Development" },
    { value: "channel-manager", label: "Channel Manager" },
    { value: "account-manager", label: "Account Manager" },
  ],
  "marketing-brand-growth-pr": [
    { value: "marketing-director", label: "Marketing Director" },
    { value: "growth-manager", label: "Growth Manager" },
    { value: "pr-manager", label: "PR Manager" },
    { value: "digital-marketing", label: "Digital Marketing" },
    { value: "content-marketing", label: "Content Marketing" },
    { value: "seo-specialist", label: "SEO Specialist" },
  ],
  "finance-admin-commercial": [
    { value: "finance-director", label: "Finance Director" },
    { value: "accountant", label: "Accountant" },
    { value: "bookkeeping", label: "Bookkeeping" },
    { value: "financial-planning", label: "Financial Planning" },
    { value: "commercial-manager", label: "Commercial Manager" },
  ],
  "people-culture-esg": [
    { value: "hr-director", label: "HR Director" },
    { value: "talent-acquisition", label: "Talent Acquisition" },
    { value: "culture-manager", label: "Culture Manager" },
    { value: "esg-consultant", label: "ESG Consultant" },
    { value: "learning-development", label: "Learning & Development" },
  ],
  "technology-data": [
    { value: "tech-lead", label: "Tech Lead" },
    { value: "data-scientist", label: "Data Scientist" },
    { value: "software-engineer", label: "Software Engineer" },
    { value: "devops-engineer", label: "DevOps Engineer" },
    { value: "data-analyst", label: "Data Analyst" },
  ],
  "emerging-departments": [
    { value: "ai-ml-specialist", label: "AI/ML Specialist" },
    { value: "web3-consultant", label: "Web3 Consultant" },
    { value: "sustainability", label: "Sustainability" },
    { value: "innovation-manager", label: "Innovation Manager" },
  ],
} as const;

export type SubcategoryValue = 
  | typeof SUBCATEGORIES["executive-strategy"][number]["value"]
  | typeof SUBCATEGORIES["brand-product-creative"][number]["value"]
  | typeof SUBCATEGORIES["sales-channel-management"][number]["value"]
  | typeof SUBCATEGORIES["marketing-brand-growth-pr"][number]["value"]
  | typeof SUBCATEGORIES["finance-admin-commercial"][number]["value"]
  | typeof SUBCATEGORIES["people-culture-esg"][number]["value"]
  | typeof SUBCATEGORIES["technology-data"][number]["value"]
  | typeof SUBCATEGORIES["emerging-departments"][number]["value"];

// Create a flat map of all subcategories for easy lookups
export const SUBCATEGORY_MAP = new Map(
  Object.entries(SUBCATEGORIES).flatMap(([category, subs]) =>
    subs.map((sub) => [sub.value, { ...sub, category }])
  )
);

// =============================================================================
// SORT OPTIONS
// =============================================================================

export const SORT_OPTIONS = [
  { value: "-createdAt", label: "Newest" },
  { value: "createdAt", label: "Oldest" },
  { value: "-price", label: "Price: High to Low" },
  { value: "price", label: "Price: Low to High" },
] as const;

export type SortValue = typeof SORT_OPTIONS[number]["value"];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get category label by value
 */
export const getCategoryLabel = (value: string): string => {
  return CATEGORY_MAP.get(value as CategoryValue)?.label || value;
};

/**
 * Get category display label by value (shorter version for UI)
 */
export const getCategoryDisplayLabel = (value: string): string => {
  return CATEGORY_MAP.get(value as CategoryValue)?.displayLabel || value;
};

/**
 * Get subcategory label by value
 */
export const getSubcategoryLabel = (value: string): string => {
  return SUBCATEGORY_MAP.get(value as SubcategoryValue)?.label || value;
};

/**
 * Get subcategories for a specific category
 */
export const getSubcategoriesForCategory = (
  categoryValue: CategoryValue
): readonly { value: string; label: string }[] => {
  return SUBCATEGORIES[categoryValue] || [];
};

/**
 * Format price for display
 */
export const formatPrice = (
  price?: { amount: number; currency: string },
  showCurrency = true
): string => {
  if (!price) return "Price not set";
  const amount = price.amount / 100;
  return showCurrency
    ? `${PRICING_CONFIG.CURRENCY_SYMBOL}${amount.toFixed(2)}`
    : amount.toFixed(2);
};

/**
 * Convert price to cents (for API)
 */
export const priceToCents = (price: number): number => {
  return Math.round(price * 100);
};

/**
 * Convert price from cents (from API)
 */
export const priceFromCents = (cents: number): number => {
  return cents / 100;
};

/**
 * Format listing type label
 */
export const formatListingTypeLabel = (value: string): string => {
  const listingType = LISTING_TYPES.find((lt) => lt.value === value);
  return listingType?.label || value.replace(/_/g, " ");
};
