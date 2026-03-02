import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_hero_links_link_type" AS ENUM('page', 'custom');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_links_link_type" AS ENUM('page', 'custom');
  CREATE TYPE "public"."enum_orders_order_status" AS ENUM('open', 'kitchen', 'completed', 'cancelled');
  CREATE TYPE "public"."enum_orders_delivery_method" AS ENUM('delivery', 'pickup');
  CREATE TYPE "public"."enum_orders_payment_method" AS ENUM('online', 'cash', 'cash_pin');
  CREATE TYPE "public"."enum_orders_payment_status" AS ENUM('paid', 'not_paid', 'processing');
  CREATE TABLE "pages_blocks_hero_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_pages_blocks_hero_links_link_type",
  	"link_id" integer,
  	"link_custom_title" varchar,
  	"link_custom_url" varchar,
  	"link_custom_new_tab" boolean
  );
  
  CREATE TABLE "_pages_v_blocks_hero_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum__pages_v_blocks_hero_links_link_type",
  	"link_id" integer,
  	"link_custom_title" varchar,
  	"link_custom_url" varchar,
  	"link_custom_new_tab" boolean,
  	"_uuid" varchar
  );
  
  CREATE TABLE "business_info_service_areas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"city" varchar NOT NULL
  );
  
  CREATE TABLE "business_info" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"business_name" varchar NOT NULL,
  	"tagline" varchar,
  	"phone" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"street_address" varchar NOT NULL,
  	"postal_code" varchar NOT NULL,
  	"city" varchar NOT NULL,
  	"country" varchar DEFAULT 'NL',
  	"google_maps_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "orders_order_items_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"option" varchar NOT NULL,
  	"price" numeric
  );
  
  CREATE TABLE "orders_order_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"menu_item_id" integer NOT NULL,
  	"custom_wish" varchar,
  	"price" numeric DEFAULT 0,
  	"quantity" numeric DEFAULT 1
  );
  
  CREATE TABLE "orders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order_id" varchar NOT NULL,
  	"order_date" timestamp(3) with time zone NOT NULL,
  	"customer_name" varchar NOT NULL,
  	"customer_email" varchar NOT NULL,
  	"customer_phone" varchar NOT NULL,
  	"order_status" "enum_orders_order_status" DEFAULT 'open' NOT NULL,
  	"order_total" numeric NOT NULL,
  	"delivery_address" varchar NOT NULL,
  	"delivery_duration" numeric,
  	"accepted_at" timestamp(3) with time zone,
  	"delivery_costs" numeric NOT NULL,
  	"tip_amount" numeric DEFAULT 0,
  	"delivery_method" "enum_orders_delivery_method" DEFAULT 'delivery' NOT NULL,
  	"payment_method" "enum_orders_payment_method" NOT NULL,
  	"payment_status" "enum_orders_payment_status" DEFAULT 'not_paid',
  	"cash_change_info" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "home_page_categories_category_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"image_id" integer,
  	"url" varchar DEFAULT '/menu'
  );
  
  CREATE TABLE "home_page_about_about_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_delivery_areas_section_delivery_areas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"city" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"eta" varchar,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"business_info_id" integer,
  	"hero_hero_background_image_id" integer,
  	"hero_hero_badge" varchar DEFAULT 'Ambachtelijk • Lokaal • Snel bezorgd',
  	"hero_hero_title" varchar DEFAULT 'La Pizza Zevenaar',
  	"hero_hero_subtitle" varchar,
  	"hero_primary_button_label" varchar DEFAULT 'Eten bestellen',
  	"hero_primary_button_url" varchar DEFAULT '/menu',
  	"hero_secondary_button_label" varchar DEFAULT 'Bel ons',
  	"hero_hero_rating_text" varchar DEFAULT '4.5 op Google',
  	"categories_categories_heading" varchar DEFAULT 'Wat heeft u trek in vandaag?',
  	"categories_categories_description" varchar,
  	"hours_location_hours_heading" varchar DEFAULT 'Kom langs of bestel direct',
  	"hours_location_hours_description" varchar,
  	"hours_location_location_note" varchar,
  	"about_about_heading" varchar DEFAULT 'Ambachtelijke smaak, midden in Zevenaar',
  	"about_quote_text" varchar DEFAULT '"Uw favoriete pizza-avond begint hier."',
  	"about_quote_description" varchar,
  	"about_quote_button_label" varchar DEFAULT 'Bel direct',
  	"about_quote_button_url" varchar DEFAULT 'tel:0316123456',
  	"delivery_areas_section_delivery_areas_heading" varchar DEFAULT 'Wij bezorgen eten bij u in de buurt',
  	"delivery_areas_section_delivery_areas_description" varchar,
  	"meta_title" varchar,
  	"meta_image_id" integer,
  	"meta_description" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "search_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "search" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "search_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "search_categories" CASCADE;
  DROP TABLE "search" CASCADE;
  DROP TABLE "search_rels" CASCADE;
  ALTER TABLE "pages_blocks_hero" DROP CONSTRAINT "pages_blocks_hero_link_primary_id_pages_id_fk";
  
  ALTER TABLE "pages_blocks_hero" DROP CONSTRAINT "pages_blocks_hero_link_secondary_id_pages_id_fk";
  
  ALTER TABLE "_pages_v_blocks_hero" DROP CONSTRAINT "_pages_v_blocks_hero_link_primary_id_pages_id_fk";
  
  ALTER TABLE "_pages_v_blocks_hero" DROP CONSTRAINT "_pages_v_blocks_hero_link_secondary_id_pages_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_search_fk";
  
  DROP INDEX "pages_blocks_hero_link_primary_idx";
  DROP INDEX "pages_blocks_hero_link_secondary_idx";
  DROP INDEX "_pages_v_blocks_hero_link_primary_idx";
  DROP INDEX "_pages_v_blocks_hero_link_secondary_idx";
  DROP INDEX "payload_locked_documents_rels_search_id_idx";
  ALTER TABLE "menu_items" ADD COLUMN "visible" boolean DEFAULT true;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "business_info_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "orders_id" integer;
  ALTER TABLE "pages_blocks_hero_links" ADD CONSTRAINT "pages_blocks_hero_links_link_id_pages_id_fk" FOREIGN KEY ("link_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_links" ADD CONSTRAINT "pages_blocks_hero_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_links" ADD CONSTRAINT "_pages_v_blocks_hero_links_link_id_pages_id_fk" FOREIGN KEY ("link_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_links" ADD CONSTRAINT "_pages_v_blocks_hero_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "business_info_service_areas" ADD CONSTRAINT "business_info_service_areas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."business_info"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders_order_items_options" ADD CONSTRAINT "orders_order_items_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders_order_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders_order_items" ADD CONSTRAINT "orders_order_items_menu_item_id_menu_items_id_fk" FOREIGN KEY ("menu_item_id") REFERENCES "public"."menu_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders_order_items" ADD CONSTRAINT "orders_order_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_categories_category_cards" ADD CONSTRAINT "home_page_categories_category_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_categories_category_cards" ADD CONSTRAINT "home_page_categories_category_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_about_about_paragraphs" ADD CONSTRAINT "home_page_about_about_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_delivery_areas_section_delivery_areas" ADD CONSTRAINT "home_page_delivery_areas_section_delivery_areas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_business_info_id_business_info_id_fk" FOREIGN KEY ("business_info_id") REFERENCES "public"."business_info"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_hero_hero_background_image_id_media_id_fk" FOREIGN KEY ("hero_hero_background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_links_order_idx" ON "pages_blocks_hero_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_links_parent_id_idx" ON "pages_blocks_hero_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_links_link_idx" ON "pages_blocks_hero_links" USING btree ("link_id");
  CREATE INDEX "_pages_v_blocks_hero_links_order_idx" ON "_pages_v_blocks_hero_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_links_parent_id_idx" ON "_pages_v_blocks_hero_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_links_link_idx" ON "_pages_v_blocks_hero_links" USING btree ("link_id");
  CREATE INDEX "business_info_service_areas_order_idx" ON "business_info_service_areas" USING btree ("_order");
  CREATE INDEX "business_info_service_areas_parent_id_idx" ON "business_info_service_areas" USING btree ("_parent_id");
  CREATE INDEX "business_info_updated_at_idx" ON "business_info" USING btree ("updated_at");
  CREATE INDEX "business_info_created_at_idx" ON "business_info" USING btree ("created_at");
  CREATE INDEX "orders_order_items_options_order_idx" ON "orders_order_items_options" USING btree ("_order");
  CREATE INDEX "orders_order_items_options_parent_id_idx" ON "orders_order_items_options" USING btree ("_parent_id");
  CREATE INDEX "orders_order_items_order_idx" ON "orders_order_items" USING btree ("_order");
  CREATE INDEX "orders_order_items_parent_id_idx" ON "orders_order_items" USING btree ("_parent_id");
  CREATE INDEX "orders_order_items_menu_item_idx" ON "orders_order_items" USING btree ("menu_item_id");
  CREATE INDEX "orders_updated_at_idx" ON "orders" USING btree ("updated_at");
  CREATE INDEX "orders_created_at_idx" ON "orders" USING btree ("created_at");
  CREATE INDEX "home_page_categories_category_cards_order_idx" ON "home_page_categories_category_cards" USING btree ("_order");
  CREATE INDEX "home_page_categories_category_cards_parent_id_idx" ON "home_page_categories_category_cards" USING btree ("_parent_id");
  CREATE INDEX "home_page_categories_category_cards_image_idx" ON "home_page_categories_category_cards" USING btree ("image_id");
  CREATE INDEX "home_page_about_about_paragraphs_order_idx" ON "home_page_about_about_paragraphs" USING btree ("_order");
  CREATE INDEX "home_page_about_about_paragraphs_parent_id_idx" ON "home_page_about_about_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "home_page_delivery_areas_section_delivery_areas_order_idx" ON "home_page_delivery_areas_section_delivery_areas" USING btree ("_order");
  CREATE INDEX "home_page_delivery_areas_section_delivery_areas_parent_id_idx" ON "home_page_delivery_areas_section_delivery_areas" USING btree ("_parent_id");
  CREATE INDEX "home_page_business_info_idx" ON "home_page" USING btree ("business_info_id");
  CREATE INDEX "home_page_hero_hero_hero_background_image_idx" ON "home_page" USING btree ("hero_hero_background_image_id");
  CREATE INDEX "home_page_meta_meta_image_idx" ON "home_page" USING btree ("meta_image_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_business_info_fk" FOREIGN KEY ("business_info_id") REFERENCES "public"."business_info"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_orders_fk" FOREIGN KEY ("orders_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_business_info_id_idx" ON "payload_locked_documents_rels" USING btree ("business_info_id");
  CREATE INDEX "payload_locked_documents_rels_orders_id_idx" ON "payload_locked_documents_rels" USING btree ("orders_id");
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "link_primary_id";
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "link_secondary_id";
  ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN "link_primary_id";
  ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN "link_secondary_id";
  ALTER TABLE "menu_items" DROP COLUMN "op_voorraad";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "search_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "search_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"relation_to" varchar,
  	"category_i_d" varchar,
  	"title" varchar
  );
  
  CREATE TABLE "search" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"priority" numeric,
  	"slug" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "search_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer
  );
  
  ALTER TABLE "pages_blocks_hero_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_hero_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "business_info_service_areas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "business_info" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders_order_items_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders_order_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_categories_category_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_about_about_paragraphs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_delivery_areas_section_delivery_areas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_hero_links" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_links" CASCADE;
  DROP TABLE "business_info_service_areas" CASCADE;
  DROP TABLE "business_info" CASCADE;
  DROP TABLE "orders_order_items_options" CASCADE;
  DROP TABLE "orders_order_items" CASCADE;
  DROP TABLE "orders" CASCADE;
  DROP TABLE "home_page_categories_category_cards" CASCADE;
  DROP TABLE "home_page_about_about_paragraphs" CASCADE;
  DROP TABLE "home_page_delivery_areas_section_delivery_areas" CASCADE;
  DROP TABLE "home_page" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_business_info_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_orders_fk";
  
  DROP INDEX "payload_locked_documents_rels_business_info_id_idx";
  DROP INDEX "payload_locked_documents_rels_orders_id_idx";
  ALTER TABLE "pages_blocks_hero" ADD COLUMN "link_primary_id" integer;
  ALTER TABLE "pages_blocks_hero" ADD COLUMN "link_secondary_id" integer;
  ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN "link_primary_id" integer;
  ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN "link_secondary_id" integer;
  ALTER TABLE "menu_items" ADD COLUMN "op_voorraad" boolean DEFAULT true;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "search_id" integer;
  ALTER TABLE "search_categories" ADD CONSTRAINT "search_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."search"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "search" ADD CONSTRAINT "search_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "search_rels" ADD CONSTRAINT "search_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."search"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "search_rels" ADD CONSTRAINT "search_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "search_categories_order_idx" ON "search_categories" USING btree ("_order");
  CREATE INDEX "search_categories_parent_id_idx" ON "search_categories" USING btree ("_parent_id");
  CREATE INDEX "search_slug_idx" ON "search" USING btree ("slug");
  CREATE INDEX "search_meta_meta_image_idx" ON "search" USING btree ("meta_image_id");
  CREATE INDEX "search_updated_at_idx" ON "search" USING btree ("updated_at");
  CREATE INDEX "search_created_at_idx" ON "search" USING btree ("created_at");
  CREATE INDEX "search_rels_order_idx" ON "search_rels" USING btree ("order");
  CREATE INDEX "search_rels_parent_idx" ON "search_rels" USING btree ("parent_id");
  CREATE INDEX "search_rels_path_idx" ON "search_rels" USING btree ("path");
  CREATE INDEX "search_rels_posts_id_idx" ON "search_rels" USING btree ("posts_id");
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_link_primary_id_pages_id_fk" FOREIGN KEY ("link_primary_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_link_secondary_id_pages_id_fk" FOREIGN KEY ("link_secondary_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_link_primary_id_pages_id_fk" FOREIGN KEY ("link_primary_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_link_secondary_id_pages_id_fk" FOREIGN KEY ("link_secondary_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_search_fk" FOREIGN KEY ("search_id") REFERENCES "public"."search"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_link_primary_idx" ON "pages_blocks_hero" USING btree ("link_primary_id");
  CREATE INDEX "pages_blocks_hero_link_secondary_idx" ON "pages_blocks_hero" USING btree ("link_secondary_id");
  CREATE INDEX "_pages_v_blocks_hero_link_primary_idx" ON "_pages_v_blocks_hero" USING btree ("link_primary_id");
  CREATE INDEX "_pages_v_blocks_hero_link_secondary_idx" ON "_pages_v_blocks_hero" USING btree ("link_secondary_id");
  CREATE INDEX "payload_locked_documents_rels_search_id_idx" ON "payload_locked_documents_rels" USING btree ("search_id");
  ALTER TABLE "menu_items" DROP COLUMN "visible";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "business_info_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "orders_id";
  DROP TYPE "public"."enum_pages_blocks_hero_links_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_hero_links_link_type";
  DROP TYPE "public"."enum_orders_order_status";
  DROP TYPE "public"."enum_orders_delivery_method";
  DROP TYPE "public"."enum_orders_payment_method";
  DROP TYPE "public"."enum_orders_payment_status";`)
}
