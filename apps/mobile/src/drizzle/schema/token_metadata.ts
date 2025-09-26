import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { tokenMints } from "./token_mints";

export const tokenMetadata = sqliteTable("token_metadata", {
	mint: text("mint")
		.primaryKey()
		.references(() => tokenMints.mint, { onDelete: "cascade" }),
	name: text("name"),
	symbol: text("symbol"),
	uri: text("uri"),
	extensions: text("extensions"), // JSON string for Token-2022 extras (if any)
	updatedAt: integer("updated_at", { mode: "timestamp" })
		.notNull()
		.default(sql`(strftime('%s','now'))`),
});

export type TokenMetadataRow = typeof tokenMetadata.$inferSelect;
export type NewTokenMetadataRow = typeof tokenMetadata.$inferInsert;
