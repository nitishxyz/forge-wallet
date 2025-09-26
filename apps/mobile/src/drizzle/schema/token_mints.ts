import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const tokenMints = sqliteTable("token_mints", {
	mint: text("mint").primaryKey(),
	program: text("program", { length: 16 }) // 'token' | 'token2022'
		.notNull()
		.default("token"),
	decimals: integer("decimals").notNull().default(0),
	supplyRaw: integer("supply_raw", { mode: "bigint" }).default(0n),
	mintAuthority: text("mint_authority"),
	freezeAuthority: text("freeze_authority"),
	updatedAt: integer("updated_at", { mode: "timestamp" })
		.notNull()
		.default(sql`(strftime('%s','now'))`),
});

export type TokenMintRow = typeof tokenMints.$inferSelect;
export type NewTokenMintRow = typeof tokenMints.$inferInsert;
