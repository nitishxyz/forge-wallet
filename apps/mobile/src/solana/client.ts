import type {
	GetLatestBlockhashApi,
	Instruction,
	RpcSubscriptions,
	TransactionMessage,
} from "@solana/kit";
import {
	address,
	appendTransactionMessageInstruction,
	compileTransactionMessage,
	createSolanaRpc,
	createSolanaRpcSubscriptions,
	createTransactionMessage,
	prependTransactionMessageInstruction,
	type Rpc,
	sendAndConfirmTransactionFactory,
	setTransactionMessageFeePayer,
	setTransactionMessageLifetimeUsingBlockhash,
} from "@solana/kit";
import { getSetComputeUnitLimitInstruction } from "@solana-program/compute-budget";
import { getTransferSolInstruction } from "@solana-program/system";
import {
	findAssociatedTokenPda,
	getCreateAssociatedTokenInstructionAsync,
	getTransferCheckedInstruction,
	TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";

export type SolanaEndpoints = {
	httpUrl: string;
	wsUrl?: string;
};

export type SolanaClient = {
	rpc: Rpc<GetLatestBlockhashApi>;
	rpcSubscriptions?: RpcSubscriptions<any>;
	getLatestBlockhash: (
		commitment?: "processed" | "confirmed" | "finalized",
	) => Promise<{
		blockhash: string;
		lastValidBlockHeight: bigint | number;
	}>;
	// Helpers
	computeBudgetIx: (units: number) => Instruction<string>;
	ensureAtaIxAsync: (input: {
		payerSigner: any; // TransactionSigner
		owner: string;
		mint: string;
		tokenProgram?: string;
	}) => Promise<Instruction<string>>;
	transferSolIx: (input: {
		sourceSigner: any; // TransactionSigner
		destination: string;
		lamports: bigint | number;
	}) => Instruction<string>;
	transferSplCheckedIx: (input: {
		sourceAta: string;
		destinationAta: string;
		mint: string;
		authoritySigner: any; // TransactionSigner
		amount: bigint | number;
		decimals: number;
	}) => Instruction<string>;
	// Message utilities
	createBaseMessage: (params: {
		feePayer: string;
		blockhash: string;
		lastValidBlockHeight: bigint | number;
		version?: "legacy" | "v0";
	}) => TransactionMessage & any;
	append: (
		ix: Instruction<string>,
		msg: TransactionMessage & any,
	) => TransactionMessage & any;
	prepend: (
		ix: Instruction<string>,
		msg: TransactionMessage & any,
	) => TransactionMessage & any;
	compile: (msg: TransactionMessage & any) => any;
	sendAndConfirm?: ReturnType<typeof sendAndConfirmTransactionFactory>;
};

export function createSolanaClient(endpoints: SolanaEndpoints): SolanaClient {
	const rpc = createSolanaRpc(endpoints.httpUrl);
	const rpcSubscriptions = endpoints.wsUrl
		? createSolanaRpcSubscriptions(endpoints.wsUrl)
		: undefined;

	const sendAndConfirm = rpcSubscriptions
		? sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions })
		: undefined;

	return {
		rpc,
		rpcSubscriptions,
		getLatestBlockhash: async (commitment) => {
			const res = await rpc
				.getLatestBlockhash({ commitment: commitment ?? "finalized" })
				.send();
			return {
				blockhash: res.value.blockhash,
				lastValidBlockHeight: res.value.lastValidBlockHeight,
			};
		},
		computeBudgetIx: (units: number) => {
			return getSetComputeUnitLimitInstruction({ units });
		},
		ensureAtaIxAsync: async ({ payerSigner, owner, mint, tokenProgram }) => {
			// If no ATA is supplied, the async helper will derive and create it
			return getCreateAssociatedTokenInstructionAsync({
				payer: payerSigner,
				owner: address(owner),
				mint: address(mint),
				systemProgram: address("11111111111111111111111111111111"),
				tokenProgram: address(tokenProgram ?? TOKEN_PROGRAM_ADDRESS),
			});
		},
		transferSolIx: ({ sourceSigner, destination, lamports }) => {
			return getTransferSolInstruction({
				source: sourceSigner,
				destination: address(destination),
				amount: typeof lamports === "bigint" ? lamports : BigInt(lamports),
			});
		},
		transferSplCheckedIx: ({
			sourceAta,
			destinationAta,
			mint,
			authoritySigner,
			amount,
			decimals,
		}) => {
			return getTransferCheckedInstruction({
				source: address(sourceAta),
				destination: address(destinationAta),
				mint: address(mint),
				authority: authoritySigner,
				amount: typeof amount === "bigint" ? amount : BigInt(amount),
				decimals,
			});
		},
		createBaseMessage: ({
			feePayer,
			blockhash,
			lastValidBlockHeight,
			version,
		}) => {
			let msg = createTransactionMessage({ version: version ?? "v0" });
			msg = setTransactionMessageFeePayer(address(feePayer), msg);
			msg = setTransactionMessageLifetimeUsingBlockhash(
				{ blockhash, lastValidBlockHeight },
				msg,
			);
			return msg as TransactionMessage & any;
		},
		append: (ix, msg) => appendTransactionMessageInstruction(ix, msg),
		prepend: (ix, msg) => prependTransactionMessageInstruction(ix, msg),
		compile: (msg) => compileTransactionMessage(msg),
		sendAndConfirm,
	};
}

export { findAssociatedTokenPda };
