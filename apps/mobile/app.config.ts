const env = process.env.EXPO_PUBLIC_ENV;
const bundleIdentifier = env ? `forge.wallet.${env}` : `xyz.soljar.wallet`;
const scheme = env ? `forge${env}` : `forge`;

const name = env ? `Forge (${env.toUpperCase()})` : "Forge";

const config = {
	expo: {
		name,
		slug: "forge",
		version: "0.0.1",
		orientation: "portrait",
		icon: "./assets/images/icon.png",
		scheme,
		userInterfaceStyle: "automatic",
		newArchEnabled: true,
		ios: {
			supportsTablet: false,
			bundleIdentifier: bundleIdentifier,
			infoPlist: {
				ITSAppUsesNonExemptEncryption: false,
				NSCameraUsageDescription: "Allow $(PRODUCT_NAME) to access your camera",
			},
		},
		android: {
			adaptiveIcon: {
				backgroundColor: "#E6F4FE",
				foregroundImage: "./assets/images/android-icon-foreground.png",
				backgroundImage: "./assets/images/android-icon-background.png",
				monochromeImage: "./assets/images/android-icon-monochrome.png",
			},
			package: bundleIdentifier,
			edgeToEdgeEnabled: true,
			predictiveBackGestureEnabled: false,
			permissions: ["android.permission.CAMERA"],
		},
		web: {
			output: "static",
			favicon: "./assets/images/favicon.png",
		},
		plugins: [
			"expo-router",
			"./plugins/with-op-sqlite-expo-updates.js",
			[
				"expo-splash-screen",
				{
					image: "./assets/images/splash-icon.png",
					imageWidth: 200,
					resizeMode: "contain",
					backgroundColor: "#ffffff",
					dark: {
						backgroundColor: "#000000",
					},
				},
			],
			"expo-web-browser",
			[
				"expo-build-properties",
				{
					ios: {
						deploymentTarget: "16.0",
					},
					android: {
						compileSdkVersion: 35,
					},
				},
			],
			[
				"expo-secure-store",
				{
					configureAndroidBackup: true,
					faceIDPermission:
						"Allow $(PRODUCT_NAME) to access your Face ID biometric data.",
				},
			],
			"react-native-edge-to-edge",
			[
				"expo-font",
				{
					fonts: [
						"./assets/fonts/SpaceMono-Regular.ttf",
						"./assets/fonts/BerkeleyMono.otf",
						"./assets/fonts/Berkeley Mono Variable.ttf",
					],
				},
			],
			[
				"react-native-vision-camera",
				{
					cameraPermissionText:
						"$(PRODUCT_NAME) needs access to your Camera. To Scan QR Codes.",

					// optionally, if you want to record audio:
					enableMicrophonePermission: false,
					enableCodeScanner: true,
				},
			],
		],
		experiments: {
			typedRoutes: true,
			reactCompiler: true,
		},
		extra: {
			router: {},
			eas: {
				projectId: "49a55c8b-960a-4986-92f7-1bf89b9b6268",
			},
		},
		updates: {
			url: "https://u.expo.dev/49a55c8b-960a-4986-92f7-1bf89b9b6268",
		},
		runtimeVersion: {
			policy: "appVersion",
		},
		owner: "slashforge",
	},
};

export default config;
