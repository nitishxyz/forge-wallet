import { relations } from "drizzle-orm";
import { tokenMetadata } from "./token_metadata";
import { tokenMints } from "./token_mints";
import { transactions } from "./transactions";
import { userTokenAccounts } from "./user_token_accounts";
import { wallets } from "./wallets";

export const walletsRelations = relations(wallets, ({ many }) => ({
	tokenAccounts: many(userTokenAccounts),
	transactions: many(transactions),
}));

export const userTokenAccountsRelations = relations(
	userTokenAccounts,
	({ one, many }) => ({
		wallet: one(wallets, {
			fields: [userTokenAccounts.walletPubkey],
			references: [wallets.publicKey],
		}),
		transactions: many(transactions),
	}),
);

export const tokenMintsRelations = relations(tokenMints, ({ one }) => ({
	metadata: one(tokenMetadata, {
		fields: [tokenMints.mint],
		references: [tokenMetadata.mint],
	}),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
	wallet: one(wallets, {
		fields: [transactions.walletPubkey],
		references: [wallets.publicKey],
	}),
}));

export { wallets, userTokenAccounts, tokenMints, tokenMetadata, transactions };
