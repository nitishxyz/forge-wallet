import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import type React from "react";
import { memo } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
// import { DevToolbar } from "@/ui/dev-toolbar";
import { UpdateNotificationManager } from "@/components/update-notification-manager";
import { SonnerOverlay } from "@/ui/sonner-overlay";

import { NetworkErrorProvider } from "./network-error-provider";
import { QueryProvider } from "./query-provider";
import { SonnerProvider } from "./sonner-provider";
import { ThemeContextProvider } from "./theme-context";
import { ThemeProvider } from "./theme-provider";

const CoreProviders = memo(({ children }: { children: React.ReactNode }) => (
	<ThemeContextProvider>
		<ThemeProvider>
			<SonnerProvider>
				<NetworkErrorProvider>{children}</NetworkErrorProvider>
			</SonnerProvider>
		</ThemeProvider>
	</ThemeContextProvider>
));
CoreProviders.displayName = "CoreProviders";

const AuthProviders = memo(({ children }: { children: React.ReactNode }) => (
	<QueryProvider>{children}</QueryProvider>
));
AuthProviders.displayName = "AuthProviders";

const DataProviders = memo(({ children }: { children: React.ReactNode }) => (
	<>{children}</>
));
DataProviders.displayName = "DataProviders";

const Overlays = memo(() => (
	<>
		<UpdateNotificationManager />
		<SonnerOverlay />
		{/*{__DEV__ && <DevToolbar />}*/}
	</>
));
Overlays.displayName = "Overlays";

export const RootProvider = memo(
	({ children }: { children: React.ReactNode }) => {
		return (
			<GestureHandlerRootView style={{ flex: 1 }}>
				<CoreProviders>
					<KeyboardProvider>
						<AuthProviders>
							<BottomSheetModalProvider>
								<DataProviders>
									{children}
									<Overlays />
								</DataProviders>
							</BottomSheetModalProvider>
						</AuthProviders>
					</KeyboardProvider>
				</CoreProviders>
			</GestureHandlerRootView>
		);
	},
);
RootProvider.displayName = "RootProvider";
