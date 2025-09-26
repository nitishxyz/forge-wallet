import { domains } from "./domains";
import { vpc } from "./vpc";

export const web = new sst.aws.Nextjs("ForgeWalletWeb", {
	vpc: vpc,
	path: "./apps/web",
	link: [],
	domain: {
		name: domains.platform,
		redirects: [`www.${domains.platform}`],
		dns: sst.cloudflare.dns(),
	},
	environment: {
		NEXT_PUBLIC_STAGE: $app.stage,
	},
	buildCommand:
		"bun install --frozen-lockfile && bunx --yes @opennextjs/aws@3.5.3 build",
	dev: {
		command: "bun run dev",
	},
});
