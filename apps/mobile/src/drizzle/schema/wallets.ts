import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const wallets = sqliteTable("wallets", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	publicKey: text("public_key").notNull().unique(),
	label: text("label"),
	keySource: text("key_source", { length: 16 }) // 'random' (default) | 'mnemonic' (future)
		.notNull()
		.default("random"),
	secureStoreKeyId: text("secure_store_key_id").notNull(),
	lastSigMain: text("last_sig_main"), // cursor for SOL tx history
	archived: integer("archived", { mode: "boolean" }).notNull().default(false),
	createdAt: integer("created_at", { mode: "timestamp" })
		.notNull()
		.default(sql`(strftime('%s','now'))`),
});

export type WalletRow = typeof wallets.$inferSelect;
export type NewWalletRow = typeof wallets.$inferInsert;
