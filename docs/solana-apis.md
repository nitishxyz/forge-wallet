# Solana Kit and Program APIs — Local Reference

This doc summarizes the modern APIs we use for Forge Wallet. We avoid legacy `@solana/web3.js` and `@solana/spl-token`.

- Core SDK: `@solana/kit`
- Programs: `@solana-program/system`, `@solana-program/token`, `@solana-program/token-2022`, `@solana-program/compute-budget`

## Core (`@solana/kit`)

- RPC and subscriptions
  - `createSolanaRpc(endpoint)`, `createSolanaRpcSubscriptions(wsEndpoint)`
  - Cluster helpers: `devnet(url)`, `testnet(url)`, `mainnet(url)`
  - Types: `Rpc<Get...Api>`, `RpcSubscriptions<...>`
- Addresses & lamports
  - `address(string)`, `lamports(…n)`
  - PDAs: `getProgramDerivedAddress`, `createAddressWithSeed`
- Keys/Signers
  - `generateKeyPairSigner()`, `createKeyPairSignerFromPrivateKeyBytes(bytes)`
  - `signTransaction(transaction)`, `signBytes(bytes)`
- Transaction messages
  - `createTransactionMessage({ version })`
  - `setTransactionMessageFeePayer(address)`, `setTransactionMessageLifetimeUsingBlockhash({ blockhash, lastValidBlockHeight })`
  - `appendTransactionMessageInstruction(...)` / `prependTransactionMessageInstruction(...)`
  - `compileTransactionMessage(message)`
  - Lookup tables helpers:
    - `decompileTransactionMessageFetchingLookupTables(...)`
    - `fetchAddressesForLookupTables([...])`
- Sending transactions
  - `sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions })`
  - `sendAndConfirmDurableNonceTransactionFactory({ rpc, rpcSubscriptions })`
  - `sendTransactionWithoutConfirmingFactory({ rpc })`
- Airdrop (test clusters)
  - `airdropFactory({ rpc, rpcSubscriptions })`

## Compute Budget (`@solana-program/compute-budget`)

- Set transaction-wide limits or price:
  - `getSetComputeUnitLimitInstruction({ units })`
  - `getSetComputeUnitPriceInstruction({ microLamports })`
  - `getRequestUnitsInstruction({ units, additionalFee })`
  - `getRequestHeapFrameInstruction({ bytes })`
  - `getSetLoadedAccountsDataSizeLimitInstruction({ bytes })`

Usage: prepend the instruction to your transaction message before other instructions.

## System Program (`@solana-program/system`)

Common instructions (from `dist/types/generated/instructions`):
- Transfers:
  - `getTransferSolInstruction({ source: signer, destination: address, amount })`
  - `getTransferSolWithSeedInstruction({ … })`
- Account lifecycle:
  - `getCreateAccountInstruction({ payer, newAccount, lamports, space, programAddress })`
  - `getCreateAccountWithSeedInstruction({ … })`
  - `getAssignInstruction({ account, owner })`, `getAllocateInstruction({ account, space })`
- Durable nonce:
  - `getInitializeNonceAccountInstruction`, `getAdvanceNonceAccountInstruction`,
    `getAuthorizeNonceAccountInstruction`, `getWithdrawNonceAccountInstruction`,
    `getUpgradeNonceAccountInstruction`

## Token Program (Classic) (`@solana-program/token`)

- Associated Token Account (ATA):
  - PDA helper: `findAssociatedTokenPda({ owner, mint, tokenProgram })`
  - Create ATA: `getCreateAssociatedTokenInstruction({ payer, ata, owner, mint })` or `getCreateAssociatedTokenInstructionAsync({ payer, owner, mint })`
- Transfer:
  - `getTransferInstruction({ source, destination, authority, amount, multiSigners? })`
  - `getTransferCheckedInstruction({ source, mint, destination, authority, amount, decimals })`
- Mint/init/admin (selected):
  - `getInitializeMintInstruction`, `getMintToInstruction`, `getBurnInstruction`,
    `getApproveInstruction`, `getRevokeInstruction`, `getCloseAccountInstruction`,
    `getFreezeAccountInstruction`, `getThawAccountInstruction`
- Accounts and fetch helpers:
  - `fetchToken(address)`, `fetchAllToken([...])`, `getTokenSize()`
  - Types include `Account<Token>`, codecs/decoders are generated

## Token-2022 (`@solana-program/token-2022`)

Superset of Token with additional features:
- Transfer with fee: `getTransferCheckedWithFeeInstruction`
- Metadata pointers: `initializeMetadataPointer`, `emitTokenMetadata`, `updateTokenMetadataField`, etc.
- Default account state, interest bearing, non-transferable mints, pause/resume, group pointers, confidential transfer, and more.
- Associated token account helpers also available under Token-2022.

Use Token-2022 for mints that live under the Token-2022 program ID; use classic Token for legacy SPL Token mints. Detect by inspecting the mint’s owner program.

## Example: Send SOL

```ts
import {
  address,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  createTransactionMessage,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  appendTransactionMessageInstruction,
  prependTransactionMessageInstruction,
  compileTransactionMessage,
  lamports,
  sendAndConfirmTransactionFactory,
} from '@solana/kit';
import { getTransferSolInstruction } from '@solana-program/system';
import { getSetComputeUnitLimitInstruction } from '@solana-program/compute-budget';

const rpc = createSolanaRpc('https://api.mainnet-beta.solana.com');
const rpcSubscriptions = createSolanaRpcSubscriptions('wss://api.mainnet-beta.solana.com');
const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });

// 1) Get recent blockhash
const { value: { blockhash, lastValidBlockHeight } } = await rpc.getLatestBlockhash({ commitment: 'finalized' }).send();

// 2) Build message
let msg = createTransactionMessage({ version: 'v0' });
msg = setTransactionMessageFeePayer(address(senderPubkey), msg);
msg = setTransactionMessageLifetimeUsingBlockhash({ blockhash, lastValidBlockHeight }, msg);

// Optional: compute budget
msg = prependTransactionMessageInstruction(
  getSetComputeUnitLimitInstruction({ units: 600_000 }),
  msg
);

// Transfer SOL
const ix = getTransferSolInstruction({ source: senderSigner, destination: address(recipient), amount: lamports(100_000n) });
msg = appendTransactionMessageInstruction(ix, msg);

// 3) Compile and sign
const compiled = compileTransactionMessage(msg);
// Sign using signers helpers from @solana/kit (e.g. signAndSendTransactionMessageWithSigners)

// 4) Send and confirm
await sendAndConfirm(compiled, { commitment: 'confirmed' });
```

## Example: Transfer SPL Token

```ts
import { address, createSolanaRpc, createTransactionMessage, setTransactionMessageFeePayer, setTransactionMessageLifetimeUsingBlockhash, appendTransactionMessageInstruction, compileTransactionMessage } from '@solana/kit';
import { findAssociatedTokenPda, getCreateAssociatedTokenInstructionAsync, getTransferCheckedInstruction, TOKEN_PROGRAM_ADDRESS } from '@solana-program/token';

const rpc = createSolanaRpc('https://api.mainnet-beta.solana.com');
const { value: { blockhash, lastValidBlockHeight } } = await rpc.getLatestBlockhash().send();

// Derive ATAs
const owner = address(ownerPubkey);
const mint = address(tokenMint);
const sourceAta = (await findAssociatedTokenPda({ owner, mint, tokenProgram: TOKEN_PROGRAM_ADDRESS })).address;
const destAta = (await findAssociatedTokenPda({ owner: address(recipientPubkey), mint, tokenProgram: TOKEN_PROGRAM_ADDRESS })).address;

let msg = createTransactionMessage({ version: 'v0' });
msg = setTransactionMessageFeePayer(owner, msg);
msg = setTransactionMessageLifetimeUsingBlockhash({ blockhash, lastValidBlockHeight }, msg);

// Ensure destination ATA exists (create if needed)
msg = appendTransactionMessageInstruction(
  await getCreateAssociatedTokenInstructionAsync({ payer: ownerSigner, owner: address(recipientPubkey), mint }),
  msg
);

// Transfer tokens (checked)
msg = appendTransactionMessageInstruction(
  getTransferCheckedInstruction({ source: sourceAta, destination: destAta, mint, authority: ownerSigner, amount: 1_000n, decimals: 6 }),
  msg
);

const compiled = compileTransactionMessage(msg);
// Sign and send as above
```

## Error Handling

Use `isSolanaError(err, CODE)` guards exported by `@solana/kit` for structured errors, e.g. `SOLANA_ERROR__BLOCK_HEIGHT_EXCEEDED`, `SOLANA_ERROR__INVALID_NONCE`, or preflight failure codes.

## Notes

- Always prefer typed `Address`, `Lamports`, and instruction helpers from the modern SDKs.
- Keep compute unit limits reasonable; you can estimate using simulation and add a small buffer.
- For secure key management on mobile, only keep secret keys in `expo-secure-store`; store metadata and public keys in SQLite via Drizzle.
