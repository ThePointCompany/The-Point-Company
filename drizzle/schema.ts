import { boolean, date, integer, index, numeric, pgTable, serial, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: varchar("role", { length: 32 }).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

const audit = {
  createdBy: integer("createdBy"),
  updatedBy: integer("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
};

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  legacyId: integer("legacyId"),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 120 }).notNull().default("Sin categoría"),
  supplier: varchar("supplier", { length: 160 }).default("Propio"),
  stock: integer("stock").notNull().default(0),
  cost: numeric("cost", { precision: 12, scale: 2 }).notNull().default("0"),
  minStock: integer("minStock").notNull().default(3),
  notes: text("notes"),
  active: boolean("active").notNull().default(true),
  ...audit,
}, table => ({ nameIdx: index("products_name_idx").on(table.name), categoryIdx: index("products_category_idx").on(table.category) }));

export const productFlavors = pgTable("product_flavors", {
  id: serial("id").primaryKey(),
  productId: integer("productId").notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  stock: integer("stock").notNull().default(0),
  minStock: integer("minStock").notNull().default(0),
  notes: text("notes"),
  active: boolean("active").notNull().default(true),
  ...audit,
}, table => ({
  productIdx: index("product_flavors_product_idx").on(table.productId),
  productNameIdx: uniqueIndex("product_flavors_product_name_idx").on(table.productId, table.name),
}));

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  phone: varchar("phone", { length: 80 }),
  locality: varchar("locality", { length: 140 }),
  notes: text("notes"),
  purchases: integer("purchases").notNull().default(0),
  spent: numeric("spent", { precision: 12, scale: 2 }).notNull().default("0"),
  profit: numeric("profit", { precision: 12, scale: 2 }).notNull().default("0"),
  firstPurchase: date("firstPurchase", { mode: "string" }),
  lastPurchase: date("lastPurchase", { mode: "string" }),
  ...audit,
}, table => ({ phoneIdx: index("customers_phone_idx").on(table.phone), lastPurchaseIdx: index("customers_last_purchase_idx").on(table.lastPurchase) }));

export const sales = pgTable("sales", {
  id: serial("id").primaryKey(),
  legacyId: integer("legacyId"),
  saleDate: date("saleDate", { mode: "string" }).notNull(),
  customerId: integer("customerId"),
  customerName: varchar("customerName", { length: 180 }),
  customerPhone: varchar("customerPhone", { length: 80 }),
  channel: varchar("channel", { length: 80 }).default("WhatsApp"),
  total: numeric("total", { precision: 12, scale: 2 }).notNull().default("0"),
  totalCost: numeric("totalCost", { precision: 12, scale: 2 }).notNull().default("0"),
  profit: numeric("profit", { precision: 12, scale: 2 }).notNull().default("0"),
  margin: numeric("margin", { precision: 8, scale: 2 }).notNull().default("0"),
  costKnown: boolean("costKnown").notNull().default(true),
  status: varchar("status", { length: 32 }).notNull().default("paid"),
  notes: text("notes"),
  ...audit,
}, table => ({ dateIdx: index("sales_date_idx").on(table.saleDate), customerIdx: index("sales_customer_idx").on(table.customerId) }));

export const saleItems = pgTable("sale_items", {
  id: serial("id").primaryKey(),
  saleId: integer("saleId").notNull(),
  productId: integer("productId"),
  flavorId: integer("flavorId"),
  description: text("description").notNull(),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: numeric("unitPrice", { precision: 12, scale: 2 }).notNull().default("0"),
  unitCost: numeric("unitCost", { precision: 12, scale: 2 }).notNull().default("0"),
  total: numeric("total", { precision: 12, scale: 2 }).notNull().default("0"),
  costTotal: numeric("costTotal", { precision: 12, scale: 2 }).notNull().default("0"),
  profit: numeric("profit", { precision: 12, scale: 2 }).notNull().default("0"),
  costKnown: boolean("costKnown").notNull().default(true),
  fromInventory: boolean("fromInventory").notNull().default(false),
  supplier: varchar("supplier", { length: 160 }),
  ...audit,
}, table => ({ saleIdx: index("sale_items_sale_idx").on(table.saleId), productIdx: index("sale_items_product_idx").on(table.productId) }));

export const stockMovements = pgTable("stock_movements", {
  id: serial("id").primaryKey(),
  productId: integer("productId").notNull(),
  type: varchar("type", { length: 32 }).notNull(),
  quantity: integer("quantity").notNull(),
  unitCost: numeric("unitCost", { precision: 12, scale: 2 }).notNull().default("0"),
  referenceId: integer("referenceId"),
  notes: text("notes"),
  ...audit,
}, table => ({ productIdx: index("stock_movements_product_idx").on(table.productId) }));

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  expenseDate: date("expenseDate", { mode: "string" }).notNull(),
  category: varchar("category", { length: 120 }).notNull(),
  description: varchar("description", { length: 255 }).notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull().default("0"),
  type: varchar("type", { length: 80 }).default("Operativo"),
  platform: varchar("platform", { length: 80 }),
  campaign: varchar("campaign", { length: 180 }),
  notes: text("notes"),
  ...audit,
}, table => ({ dateIdx: index("expenses_date_idx").on(table.expenseDate) }));

export const loans = pgTable("loans", {
  id: serial("id").primaryKey(),
  kind: varchar("kind", { length: 32 }).notNull().default("loan"),
  counterparty: varchar("counterparty", { length: 180 }).notNull(),
  description: varchar("description", { length: 255 }),
  currency: varchar("currency", { length: 12 }).notNull().default("USD"),
  interestRate: numeric("interestRate", { precision: 8, scale: 2 }).notNull().default("0"),
  interestUnit: varchar("interestUnit", { length: 16 }).notNull().default("percent"),
  interestPeriod: varchar("interestPeriod", { length: 32 }).notNull().default("monthly"),
  interestStartDate: date("interestStartDate", { mode: "string" }),
  interestBase: varchar("interestBase", { length: 24 }).notNull().default("initial_principal"),
  principal: numeric("principal", { precision: 12, scale: 2 }).notNull().default("0"),
  repaymentAmount: numeric("repaymentAmount", { precision: 12, scale: 2 }),
  installmentCount: integer("installmentCount"),
  installmentAmount: numeric("installmentAmount", { precision: 12, scale: 2 }),
  installmentPeriod: varchar("installmentPeriod", { length: 32 }).default("weekly"),
  hasDueDate: boolean("hasDueDate").notNull().default(true),
  paid: numeric("paid", { precision: 12, scale: 2 }).notNull().default("0"),
  balance: numeric("balance", { precision: 12, scale: 2 }).notNull().default("0"),
  startDate: date("startDate", { mode: "string" }),
  dueDate: date("dueDate", { mode: "string" }),
  status: varchar("status", { length: 32 }).notNull().default("open"),
  notes: text("notes"),
  ...audit,
}, table => ({ dueIdx: index("loans_due_idx").on(table.dueDate), statusIdx: index("loans_status_idx").on(table.status) }));

export const receivables = pgTable("receivables", {
  id: serial("id").primaryKey(),
  customerName: varchar("customerName", { length: 180 }).notNull(),
  phone: varchar("phone", { length: 80 }),
  description: varchar("description", { length: 255 }),
  principal: numeric("principal", { precision: 12, scale: 2 }).notNull().default("0"),
  paid: numeric("paid", { precision: 12, scale: 2 }).notNull().default("0"),
  balance: numeric("balance", { precision: 12, scale: 2 }).notNull().default("0"),
  dueDate: date("dueDate", { mode: "string" }),
  status: varchar("status", { length: 32 }).notNull().default("open"),
  notes: text("notes"),
  ...audit,
}, table => ({ dueIdx: index("receivables_due_idx").on(table.dueDate), statusIdx: index("receivables_status_idx").on(table.status) }));

export const adCampaigns = pgTable("ad_campaigns", {
  id: serial("id").primaryKey(),
  adDate: date("adDate", { mode: "string" }).notNull(),
  platform: varchar("platform", { length: 80 }).notNull().default("Meta Ads"),
  campaign: varchar("campaign", { length: 180 }).notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull().default("0"),
  conversations: integer("conversations").default(0),
  results: integer("results").default(0),
  notes: text("notes"),
  ...audit,
}, table => ({ dateIdx: index("ad_campaigns_date_idx").on(table.adDate) }));

export const metaAdInsights = pgTable("meta_ad_insights", {
  id: serial("id").primaryKey(),
  accountId: varchar("accountId", { length: 64 }).notNull(),
  currency: varchar("currency", { length: 12 }).notNull().default("USD"),
  dateStart: date("dateStart", { mode: "string" }).notNull(),
  dateStop: date("dateStop", { mode: "string" }).notNull(),
  level: varchar("level", { length: 16 }).notNull().default("ad"),
  campaignId: varchar("campaignId", { length: 80 }).notNull(),
  campaignName: varchar("campaignName", { length: 180 }).notNull(),
  adsetId: varchar("adsetId", { length: 80 }),
  adsetName: varchar("adsetName", { length: 180 }),
  adId: varchar("adId", { length: 80 }).notNull(),
  adName: varchar("adName", { length: 180 }).notNull(),
  impressions: integer("impressions").notNull().default(0),
  reach: integer("reach").notNull().default(0),
  frequency: numeric("frequency", { precision: 10, scale: 4 }).notNull().default("0"),
  clicksAll: integer("clicksAll").notNull().default(0),
  linkClicks: integer("linkClicks").notNull().default(0),
  spend: numeric("spend", { precision: 12, scale: 2 }).notNull().default("0"),
  ctr: numeric("ctr", { precision: 10, scale: 4 }).notNull().default("0"),
  inlineLinkClickCtr: numeric("inlineLinkClickCtr", { precision: 10, scale: 4 }).notNull().default("0"),
  cpc: numeric("cpc", { precision: 12, scale: 4 }).notNull().default("0"),
  costPerLinkClick: numeric("costPerLinkClick", { precision: 12, scale: 4 }).notNull().default("0"),
  cpm: numeric("cpm", { precision: 12, scale: 4 }).notNull().default("0"),
  messagingConversations: integer("messagingConversations").notNull().default(0),
  messagingReplies: integer("messagingReplies").notNull().default(0),
  messagingConnections: integer("messagingConnections").notNull().default(0),
  messagingFirstReplies: integer("messagingFirstReplies").notNull().default(0),
  messagingDepth2: integer("messagingDepth2").notNull().default(0),
  messagingDepth3: integer("messagingDepth3").notNull().default(0),
  videoViews: integer("videoViews").notNull().default(0),
  syncedAt: timestamp("syncedAt").defaultNow().notNull(),
}, table => ({
  uniqueInsight: uniqueIndex("meta_ad_insights_unique_idx").on(
    table.accountId,
    table.level,
    table.adId,
    table.dateStart,
    table.dateStop
  ),
  dateIdx: index("meta_ad_insights_date_idx").on(table.dateStart, table.dateStop),
  adIdx: index("meta_ad_insights_ad_idx").on(table.adId),
}));

export const backupSchedules = pgTable("backup_schedules", {
  id: serial("id").primaryKey(),
  taskUid: varchar("taskUid", { length: 160 }).notNull().unique(),
  name: varchar("name", { length: 180 }).notNull(),
  cronExpression: varchar("cronExpression", { length: 80 }).notNull(),
  timezone: varchar("timezone", { length: 80 }).notNull().default("America/Argentina/Buenos_Aires"),
  enabled: boolean("enabled").notNull().default(true),
  lastRunAt: timestamp("lastRunAt"),
  ...audit,
});

export const backupSnapshots = pgTable("backup_snapshots", {
  id: serial("id").primaryKey(),
  backupDate: date("backupDate", { mode: "string" }).notNull().unique(),
  storageKey: varchar("storageKey", { length: 255 }).notNull(),
  storageUrl: varchar("storageUrl", { length: 255 }).notNull(),
  checksum: varchar("checksum", { length: 128 }).notNull(),
  rowCount: integer("rowCount").notNull().default(0),
  status: varchar("status", { length: 32 }).notNull().default("completed"),
  error: text("error"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const editorProposals = pgTable("editor_proposals", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 180 }).notNull(),
  filePath: varchar("filePath", { length: 255 }).notNull(),
  patch: text("patch").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("proposed"),
  submittedBy: varchar("submittedBy", { length: 180 }).notNull().default("Editor restringido"),
  reviewNote: text("reviewNote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const objectives = pgTable("objectives", {
  id: serial("id").primaryKey(),
  month: varchar("month", { length: 40 }).notNull(),
  targetOrders: integer("targetOrders").notNull().default(0),
  targetRevenue: numeric("targetRevenue", { precision: 12, scale: 2 }).notNull().default("0"),
  targetProfit: numeric("targetProfit", { precision: 12, scale: 2 }).notNull().default("0"),
  targetNet: numeric("targetNet", { precision: 12, scale: 2 }).notNull().default("0"),
  notes: text("notes"),
  ...audit,
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Product = typeof products.$inferSelect;
export type Customer = typeof customers.$inferSelect;
export type Sale = typeof sales.$inferSelect;
export type Loan = typeof loans.$inferSelect;
