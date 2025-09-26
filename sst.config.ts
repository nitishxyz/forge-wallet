/// <reference path="./.sst/platform/config.d.ts" />
export default $config({
	app(input) {
		return {
			name: "forge-wallet",
			removal: input?.stage === "production" ? "retain" : "remove",
			protect: ["production"].includes(input?.stage),
			home: "aws",
			providers: {
				aws: {
					profile: "slashforge",
					region: "us-east-1",
				},
			},
		};
	},
	async run() {
		const { vpc } = await import("./infra/vpc");
		await import("./infra/web");
		return {
			vpcId: vpc.id,
		};
	},
});
