-- Encumbrance Certificate schema (UTF8 database required for Tamil)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'party_role') THEN
    CREATE TYPE "party_role" AS ENUM('EXECUTANT', 'CLAIMANT');
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS "transactions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "document_no" varchar(64) NOT NULL UNIQUE,
  "execution_date" date NOT NULL,
  "registration_date" date NOT NULL,
  "nature_of_deed" varchar(256),
  "market_value" bigint,
  "consideration_value" bigint,
  "page_number" bigint
);

CREATE TABLE IF NOT EXISTS "parties" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "transaction_id" uuid NOT NULL REFERENCES "transactions"("id") ON DELETE CASCADE,
  "role" "party_role" NOT NULL,
  "raw_name_tamil" text NOT NULL,
  "translated_name_english" text
);

CREATE TABLE IF NOT EXISTS "properties" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "transaction_id" uuid NOT NULL REFERENCES "transactions"("id") ON DELETE CASCADE,
  "survey_no" varchar(128) NOT NULL,
  "plot_no" varchar(64),
  "extent" varchar(128),
  "village_name" varchar(256)
);

CREATE INDEX IF NOT EXISTS "parties_transaction_id_idx" ON "parties" ("transaction_id");
CREATE INDEX IF NOT EXISTS "properties_transaction_id_idx" ON "properties" ("transaction_id");
CREATE INDEX IF NOT EXISTS "properties_survey_no_idx" ON "properties" ("survey_no");
