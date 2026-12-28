CREATE TABLE "ad_campaigns" (
	"id" serial PRIMARY KEY NOT NULL,
	"adDate" date NOT NULL,
	"platform" varchar(80) DEFAULT 'Meta Ads' NOT NULL,
	"campaign" varchar(180) NOT NULL,
	"amount" numeric(12, 2) DEFAULT '0' NOT NULL,
	"conversations" integer DEFAULT 0,
	"results" integer DEFAULT 0,
	"notes" text,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "backup_schedules" (
	"id" serial PRIMARY KEY NOT NULL,
	"taskUid" varchar(160) NOT NULL,
	"name" varchar(180) NOT NULL,
	"cronExpression" varchar(80) NOT NULL,
	"timezone" varchar(80) DEFAULT 'America/Argentina/Buenos_Aires' NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"lastRunAt" timestamp,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "backup_schedules_taskUid_unique" UNIQUE("taskUid")
);
--> statement-breakpoint
CREATE TABLE "backup_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"backupDate" date NOT NULL,
	"storageKey" varchar(255) NOT NULL,
	"storageUrl" varchar(255) NOT NULL,
	"checksum" varchar(128) NOT NULL,
	"rowCount" integer DEFAULT 0 NOT NULL,
	"status" varchar(32) DEFAULT 'completed' NOT NULL,
	"error" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "backup_snapshots_backupDate_unique" UNIQUE("backupDate")
);
--> statement-breakpoint
CREATE TABLE "customers" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(180) NOT NULL,
	"phone" varchar(80),
	"locality" varchar(140),
	"notes" text,
	"purchases" integer DEFAULT 0 NOT NULL,
	"spent" numeric(12, 2) DEFAULT '0' NOT NULL,
	"profit" numeric(12, 2) DEFAULT '0' NOT NULL,
	"firstPurchase" date,
	"lastPurchase" date,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "editor_proposals" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(180) NOT NULL,
	"filePath" varchar(255) NOT NULL,
	"patch" text NOT NULL,
	"status" varchar(32) DEFAULT 'proposed' NOT NULL,
	"submittedBy" varchar(180) DEFAULT 'Editor restringido' NOT NULL,
	"reviewNote" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "expenses" (
	"id" serial PRIMARY KEY NOT NULL,
	"expenseDate" date NOT NULL,
	"category" varchar(120) NOT NULL,
	"description" varchar(255) NOT NULL,
	"amount" numeric(12, 2) DEFAULT '0' NOT NULL,
	"type" varchar(80) DEFAULT 'Operativo',
	"platform" varchar(80),
	"campaign" varchar(180),
	"notes" text,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "loans" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" varchar(32) DEFAULT 'loan' NOT NULL,
	"counterparty" varchar(180) NOT NULL,
	"description" varchar(255),
	"currency" varchar(12) DEFAULT 'USD' NOT NULL,
	"interestRate" numeric(8, 2) DEFAULT '0' NOT NULL,
	"interestUnit" varchar(16) DEFAULT 'percent' NOT NULL,
	"interestPeriod" varchar(32) DEFAULT 'monthly' NOT NULL,
	"interestStartDate" date,
	"interestBase" varchar(24) DEFAULT 'initial_principal' NOT NULL,
	"principal" numeric(12, 2) DEFAULT '0' NOT NULL,
	"repaymentAmount" numeric(12, 2),
	"installmentCount" integer,
	"installmentAmount" numeric(12, 2),
	"installmentPeriod" varchar(32) DEFAULT 'weekly',
	"hasDueDate" boolean DEFAULT true NOT NULL,
	"paid" numeric(12, 2) DEFAULT '0' NOT NULL,
	"balance" numeric(12, 2) DEFAULT '0' NOT NULL,
	"startDate" date,
	"dueDate" date,
	"status" varchar(32) DEFAULT 'open' NOT NULL,
	"notes" text,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meta_ad_insights" (
	"id" serial PRIMARY KEY NOT NULL,
	"accountId" varchar(64) NOT NULL,
	"currency" varchar(12) DEFAULT 'USD' NOT NULL,
	"dateStart" date NOT NULL,
	"dateStop" date NOT NULL,
	"level" varchar(16) DEFAULT 'ad' NOT NULL,
	"campaignId" varchar(80) NOT NULL,
	"campaignName" varchar(180) NOT NULL,
	"adsetId" varchar(80),
	"adsetName" varchar(180),
	"adId" varchar(80) NOT NULL,
	"adName" varchar(180) NOT NULL,
	"impressions" integer DEFAULT 0 NOT NULL,
	"reach" integer DEFAULT 0 NOT NULL,
	"frequency" numeric(10, 4) DEFAULT '0' NOT NULL,
	"clicksAll" integer DEFAULT 0 NOT NULL,
	"linkClicks" integer DEFAULT 0 NOT NULL,
	"spend" numeric(12, 2) DEFAULT '0' NOT NULL,
	"ctr" numeric(10, 4) DEFAULT '0' NOT NULL,
	"inlineLinkClickCtr" numeric(10, 4) DEFAULT '0' NOT NULL,
	"cpc" numeric(12, 4) DEFAULT '0' NOT NULL,
	"costPerLinkClick" numeric(12, 4) DEFAULT '0' NOT NULL,
	"cpm" numeric(12, 4) DEFAULT '0' NOT NULL,
	"messagingConversations" integer DEFAULT 0 NOT NULL,
	"messagingReplies" integer DEFAULT 0 NOT NULL,
	"messagingConnections" integer DEFAULT 0 NOT NULL,
	"messagingFirstReplies" integer DEFAULT 0 NOT NULL,
	"messagingDepth2" integer DEFAULT 0 NOT NULL,
	"messagingDepth3" integer DEFAULT 0 NOT NULL,
	"videoViews" integer DEFAULT 0 NOT NULL,
	"syncedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "objectives" (
	"id" serial PRIMARY KEY NOT NULL,
	"month" varchar(40) NOT NULL,
	"targetOrders" integer DEFAULT 0 NOT NULL,
	"targetRevenue" numeric(12, 2) DEFAULT '0' NOT NULL,
	"targetProfit" numeric(12, 2) DEFAULT '0' NOT NULL,
	"targetNet" numeric(12, 2) DEFAULT '0' NOT NULL,
	"notes" text,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_flavors" (
	"id" serial PRIMARY KEY NOT NULL,
	"productId" integer NOT NULL,
	"name" varchar(160) NOT NULL,
	"stock" integer DEFAULT 0 NOT NULL,
	"minStock" integer DEFAULT 0 NOT NULL,
	"notes" text,
	"active" boolean DEFAULT true NOT NULL,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" serial PRIMARY KEY NOT NULL,
	"legacyId" integer,
	"name" varchar(255) NOT NULL,
	"category" varchar(120) DEFAULT 'Sin categoría' NOT NULL,
	"supplier" varchar(160) DEFAULT 'Propio',
	"stock" integer DEFAULT 0 NOT NULL,
	"cost" numeric(12, 2) DEFAULT '0' NOT NULL,
	"minStock" integer DEFAULT 3 NOT NULL,
	"notes" text,
	"active" boolean DEFAULT true NOT NULL,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "receivables" (
	"id" serial PRIMARY KEY NOT NULL,
	"customerName" varchar(180) NOT NULL,
	"phone" varchar(80),
	"description" varchar(255),
	"principal" numeric(12, 2) DEFAULT '0' NOT NULL,
	"paid" numeric(12, 2) DEFAULT '0' NOT NULL,
	"balance" numeric(12, 2) DEFAULT '0' NOT NULL,
	"dueDate" date,
	"status" varchar(32) DEFAULT 'open' NOT NULL,
	"notes" text,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sale_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"saleId" integer NOT NULL,
	"productId" integer,
	"flavorId" integer,
	"description" text NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"unitPrice" numeric(12, 2) DEFAULT '0' NOT NULL,
	"unitCost" numeric(12, 2) DEFAULT '0' NOT NULL,
	"total" numeric(12, 2) DEFAULT '0' NOT NULL,
	"costTotal" numeric(12, 2) DEFAULT '0' NOT NULL,
	"profit" numeric(12, 2) DEFAULT '0' NOT NULL,
	"costKnown" boolean DEFAULT true NOT NULL,
	"fromInventory" boolean DEFAULT false NOT NULL,
	"supplier" varchar(160),
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sales" (
	"id" serial PRIMARY KEY NOT NULL,
	"legacyId" integer,
	"saleDate" date NOT NULL,
	"customerId" integer,
	"customerName" varchar(180),
	"customerPhone" varchar(80),
	"channel" varchar(80) DEFAULT 'WhatsApp',
	"total" numeric(12, 2) DEFAULT '0' NOT NULL,
	"totalCost" numeric(12, 2) DEFAULT '0' NOT NULL,
	"profit" numeric(12, 2) DEFAULT '0' NOT NULL,
	"margin" numeric(8, 2) DEFAULT '0' NOT NULL,
	"costKnown" boolean DEFAULT true NOT NULL,
	"status" varchar(32) DEFAULT 'paid' NOT NULL,
	"notes" text,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stock_movements" (
	"id" serial PRIMARY KEY NOT NULL,
	"productId" integer NOT NULL,
	"type" varchar(32) NOT NULL,
	"quantity" integer NOT NULL,
	"unitCost" numeric(12, 2) DEFAULT '0' NOT NULL,
	"referenceId" integer,
	"notes" text,
	"createdBy" integer,
	"updatedBy" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"openId" varchar(64) NOT NULL,
	"name" text,
	"email" varchar(320),
	"loginMethod" varchar(64),
	"role" varchar(32) DEFAULT 'user' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"lastSignedIn" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_openId_unique" UNIQUE("openId")
);
--> statement-breakpoint
CREATE INDEX "ad_campaigns_date_idx" ON "ad_campaigns" USING btree ("adDate");--> statement-breakpoint
CREATE INDEX "customers_phone_idx" ON "customers" USING btree ("phone");--> statement-breakpoint
CREATE INDEX "customers_last_purchase_idx" ON "customers" USING btree ("lastPurchase");--> statement-breakpoint
CREATE INDEX "expenses_date_idx" ON "expenses" USING btree ("expenseDate");--> statement-breakpoint
CREATE INDEX "loans_due_idx" ON "loans" USING btree ("dueDate");--> statement-breakpoint
CREATE INDEX "loans_status_idx" ON "loans" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "meta_ad_insights_unique_idx" ON "meta_ad_insights" USING btree ("accountId","level","adId","dateStart","dateStop");--> statement-breakpoint
CREATE INDEX "meta_ad_insights_date_idx" ON "meta_ad_insights" USING btree ("dateStart","dateStop");--> statement-breakpoint
CREATE INDEX "meta_ad_insights_ad_idx" ON "meta_ad_insights" USING btree ("adId");--> statement-breakpoint
CREATE INDEX "product_flavors_product_idx" ON "product_flavors" USING btree ("productId");--> statement-breakpoint
CREATE UNIQUE INDEX "product_flavors_product_name_idx" ON "product_flavors" USING btree ("productId","name");--> statement-breakpoint
CREATE INDEX "products_name_idx" ON "products" USING btree ("name");--> statement-breakpoint
CREATE INDEX "products_category_idx" ON "products" USING btree ("category");--> statement-breakpoint
CREATE INDEX "receivables_due_idx" ON "receivables" USING btree ("dueDate");--> statement-breakpoint
CREATE INDEX "receivables_status_idx" ON "receivables" USING btree ("status");--> statement-breakpoint
CREATE INDEX "sale_items_sale_idx" ON "sale_items" USING btree ("saleId");--> statement-breakpoint
CREATE INDEX "sale_items_product_idx" ON "sale_items" USING btree ("productId");--> statement-breakpoint
CREATE INDEX "sales_date_idx" ON "sales" USING btree ("saleDate");--> statement-breakpoint
CREATE INDEX "sales_customer_idx" ON "sales" USING btree ("customerId");--> statement-breakpoint
CREATE INDEX "stock_movements_product_idx" ON "stock_movements" USING btree ("productId");