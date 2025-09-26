const {
	withPodfileProperties,
	withAppDelegate,
	withPodfile,
} = require("@expo/config-plugins");

const withOpSQLiteExpoUpdates = (config) => {
	// Configure Podfile properties
	config = withPodfileProperties(config, (config) => {
		config.modResults = {
			...config.modResults,
			"expo.updates.useThirdPartySQLitePod": "true",
		};
		return config;
	});

	// Configure Podfile for static library build
	config = withPodfile(config, (config) => {
		const podfile = config.modResults;

		// Add pre_install hook for static library configuration
		const preInstallHook = `
pre_install do |installer|
  installer.pod_targets.each do |pod|
    if pod.name.eql?('op-sqlite')
      def pod.build_type
        Pod::BuildType.static_library
      end
    end
  end
end
`;

		// Check if pre_install hook already exists
		if (
			!podfile.contents.includes("op-sqlite") ||
			!podfile.contents.includes("pre_install")
		) {
			// Add the pre_install hook before the target declaration
			podfile.contents = podfile.contents.replace(
				/(prepare_react_native_project!\s*\n)/,
				`$1\n${preInstallHook}\n`,
			);
		}

		return config;
	});

	// Configure AppDelegate for expo updates workaround
	config = withAppDelegate(config, (config) => {
		const appDelegate = config.modResults;

		// Check if this is a Swift AppDelegate by looking at the content or file extension
		const isSwift =
			appDelegate.path?.endsWith(".swift") ||
			appDelegate.contents.includes("import Expo");

		if (isSwift) {
			// Handle Swift AppDelegate
			// When using iosSqlite: true, the OPSQLite module import and workaround call are not needed
			// The expo.updates.useThirdPartySQLitePod property should be sufficient
		} else {
			// Handle Objective-C AppDelegate (fallback)
			// Add the OPSQLite import
			if (!appDelegate.contents.includes('#import "OPSQLite.h"')) {
				appDelegate.contents = appDelegate.contents.replace(
					/#import "AppDelegate.h"/,
					'#import "AppDelegate.h"\n#import "OPSQLite.h"',
				);
			}

			// Add the workaround call in didFinishLaunchingWithOptions
			if (!appDelegate.contents.includes("[OPSQLite expoUpdatesWorkaround];")) {
				appDelegate.contents = appDelegate.contents.replace(
					/(- \(BOOL\)application:\s*\(UIApplication \*\)application didFinishLaunchingWithOptions:\s*\(NSDictionary \*\)launchOptions\s*\{[\s\S]*?)(return \[super application:application didFinishLaunchingWithOptions:launchOptions\];)/,
					"$1\n  // OPSQLite expo updates workaround\n  [OPSQLite expoUpdatesWorkaround];\n\n  $2",
				);
			}
		}

		return config;
	});

	return config;
};

module.exports = withOpSQLiteExpoUpdates;
