import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const config = sqliteTable("config", {
	id: integer("id").primaryKey().notNull().default(1),
	cluster: text("cluster", { length: 16 }) // 'localnet' | 'devnet' | 'testnet' | 'mainnet'
		.notNull()
		.default("localnet"),
	rpcHttp: text("rpc_http").notNull().default("http://127.0.0.1:8899"),
	rpcWs: text("rpc_ws").notNull().default("ws://127.0.0.1:8900"),
	updatedAt: integer("updated_at", { mode: "timestamp" })
		.notNull()
		.default(Math.floor(Date.now() / 1000)),
});

export type ConfigRow = typeof config.$inferSelect;
export type NewConfigRow = typeof config.$inferInsert;
