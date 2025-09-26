import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { wallets } from "./wallets";

export const userTokenAccounts = sqliteTable("user_token_accounts", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	walletPubkey: text("wallet_pubkey")
		.notNull()
		.references(() => wallets.publicKey, { onDelete: "cascade" }),
	ataAddress: text("ata_address").notNull().unique(),
	mint: text("mint").notNull(),
	program: text("program", { length: 16 }) // 'token' | 'token2022'
		.notNull()
		.default("token"),
	amountRaw: integer("amount_raw", { mode: "bigint" }).notNull().default(0n),
	state: text("state"), // e.g., 'initialized' | 'frozen'
	delegate: text("delegate"),
	lastSig: text("last_sig"), // cursor for this ATA
	updatedAt: integer("updated_at", { mode: "timestamp" })
		.notNull()
		.default(sql`(strftime('%s','now'))`),
});

export type UserTokenAccountRow = typeof userTokenAccounts.$inferSelect;
export type NewUserTokenAccountRow = typeof userTokenAccounts.$inferInsert;
