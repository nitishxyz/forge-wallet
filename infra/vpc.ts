export const vpc =
	$app.stage === "prod" || $app.stage === "dev"
		? sst.aws.Vpc.get("ForgeVpc", "vpc-0b423ec4d1e2fe320")
		: sst.aws.Vpc.get("ForgeVpc", "vpc-0b423ec4d1e2fe320");
