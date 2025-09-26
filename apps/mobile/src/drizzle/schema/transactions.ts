import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { wallets } from "./wallets";

export const transactions = sqliteTable("transactions", {
	signature: text("signature").primaryKey(),
	walletPubkey: text("wallet_pubkey").references(() => wallets.publicKey, {
		onDelete: "cascade",
	}),
	accountAddr: text("account_addr"), // main wallet address or ATA for which this was fetched
	slot: integer("slot").notNull(),
	blockTime: integer("block_time", { mode: "timestamp" }),
	status: text("status"), // 'success' | 'error' | etc.
	txKind: text("tx_kind", { length: 8 }), // 'sol' | 'spl'
	fromAddr: text("from_addr"),
	toAddr: text("to_addr"),
	mint: text("mint"), // nullable for SOL
	amountRaw: integer("amount_raw", { mode: "bigint" }),
	feeLamports: integer("fee_lamports"),
	raw: text("raw"), // JSON payload if needed
	insertedAt: integer("inserted_at", { mode: "timestamp" })
		.notNull()
		.default(sql`(strftime('%s','now'))`),
});

export type TransactionRow = typeof transactions.$inferSelect;
export type NewTransactionRow = typeof transactions.$inferInsert;
