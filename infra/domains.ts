const SUB = $app.stage === "prod" ? "" : `${$app.stage}.`;

const HOST = "forgewallet.fun";

export const domains = {
	api: `${SUB}api.${HOST}`,
	apiService: `${SUB}service.api.${HOST}`,
	platform: `${SUB}${HOST}`,
	auth: `${SUB}auth.${HOST}`,
	passkey: `${SUB}passkey.${HOST}`,
	web: `${SUB}pay.${HOST}`,
};
