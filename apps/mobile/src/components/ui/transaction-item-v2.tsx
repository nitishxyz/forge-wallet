import { Feather } from "@expo/vector-icons";
import React, { useEffect, useMemo, useRef } from "react";
import { ActivityIndicator, Animated } from "react-native";
import Avatar from "@/components/ui/avatar";
import {
	errorNotification,
	successNotification,
} from "@/components/utils/haptics";
import { Box, Icon, Text } from "@/primitives";
import { Button } from "@/primitives/button";
import { useLocalTokenByAddress } from "@/services/api/local/tokens";
import { useUser } from "@/services/api/local/users";
import { formatWalletAddress } from "@/utils/format";
import { lamportsToUiAmount } from "@/utils/token-amounts";

// Transaction type from our database schema
interface Transaction {
	id: string;
	type:
		| "transfer"
		| "incoming_transfer"
		| "outgoing_transfer"
		| "mint"
		| "swap"
		| "deposit"
		| "withdrawal"
		| "stake"
		| "program_interaction"
		| "account_creation"
		| "route_creation"
		| "fee"
		| "reward"
		| "unknown";
	status:
		| "pending"
		| "sending"
		| "confirming"
		| "confirmed"
		| "failed"
		| "expired";
	signature?: string | null;
	routeId?: string | null;
	recipientAddress?: string | null;
	senderAddress?: string | null;
	tokenMint?: string | null;
	amount?: string | null;
	metadata?: any;
	blockTime?: Date | null; // Add blockTime field
	createdAt: Date;
	updatedAt?: Date | null;
	userId: string;
}

interface TransactionItemV2Props {
	transaction: Transaction;
	onPress?: (transaction: Transaction) => void;
}

export const TransactionItemV2 = ({
	transaction,
	onPress,
}: TransactionItemV2Props) => {
	const { data: tokenMetadata } = useLocalTokenByAddress(
		transaction.tokenMint || "",
	);
	const { data: user } = useUser();

	// Animation values for status transitions (icon-specific)
	const iconScaleAnim = useRef(new Animated.Value(1)).current;
	const greenBackgroundOpacity = useRef(new Animated.Value(0)).current;
	const checkmarkOpacity = useRef(new Animated.Value(0)).current;
	const activityOpacity = useRef(new Animated.Value(1)).current;

	// Animation values for entrance animation (item-specific)
	const entranceOpacity = useRef(new Animated.Value(0)).current;
	const entranceTranslateY = useRef(new Animated.Value(20)).current;
	const entranceScale = useRef(new Animated.Value(0.95)).current;

	// Track previous status to detect changes
	const prevStatusRef = useRef(transaction.status);
	const hasAnimatedEntrance = useRef(false);

	// Entrance animation effect
	useEffect(() => {
		if (!hasAnimatedEntrance.current) {
			hasAnimatedEntrance.current = true;

			// Start entrance animation
			Animated.parallel([
				Animated.timing(entranceOpacity, {
					toValue: 1,
					duration: 400,
					useNativeDriver: true,
				}),
				Animated.timing(entranceTranslateY, {
					toValue: 0,
					duration: 400,
					useNativeDriver: true,
				}),
				Animated.timing(entranceScale, {
					toValue: 1,
					duration: 400,
					useNativeDriver: true,
				}),
			]).start();
		}
	}, [entranceOpacity, entranceTranslateY, entranceScale]);

	// Status change animation effect
	useEffect(() => {
		const currentStatus = transaction.status;
		const prevStatus = prevStatusRef.current;

		// Animate when status changes from confirming/pending to confirmed
		if (
			(prevStatus === "confirming" ||
				prevStatus === "pending" ||
				prevStatus === "sending") &&
			currentStatus === "confirmed"
		) {
			// Trigger success haptic feedback
			successNotification();

			// Start the confirmation animation sequence
			Animated.sequence([
				// 1. Scale up slightly and simultaneously transition from activity indicator to checkmark
				Animated.parallel([
					Animated.timing(iconScaleAnim, {
						toValue: 1.1,
						duration: 200,
						useNativeDriver: true,
					}),
					Animated.timing(activityOpacity, {
						toValue: 0,
						duration: 200,
						useNativeDriver: true,
					}),
					Animated.timing(checkmarkOpacity, {
						toValue: 1,
						duration: 200,
						useNativeDriver: true,
					}),
					Animated.timing(greenBackgroundOpacity, {
						toValue: 1,
						duration: 250,
						useNativeDriver: true,
					}),
				]),
				// 3. Scale back to normal
				Animated.timing(iconScaleAnim, {
					toValue: 1,
					duration: 200,
					useNativeDriver: true,
				}),
				// 4. After a brief pause, fade back to default state
				Animated.delay(1000),
				Animated.parallel([
					Animated.timing(greenBackgroundOpacity, {
						toValue: 0,
						duration: 400,
						useNativeDriver: true,
					}),
					Animated.timing(checkmarkOpacity, {
						toValue: 0,
						duration: 300,
						useNativeDriver: true,
					}),
				]),
			]).start();
		}

		// Handle failed transaction status change
		if (
			(prevStatus === "confirming" ||
				prevStatus === "pending" ||
				prevStatus === "sending") &&
			currentStatus === "failed"
		) {
			// Trigger error haptic feedback
			errorNotification();
		}

		// Reset animations if status changes back to pending/confirming
		if (
			currentStatus === "pending" ||
			currentStatus === "confirming" ||
			currentStatus === "sending"
		) {
			activityOpacity.setValue(1);
			checkmarkOpacity.setValue(0);
			greenBackgroundOpacity.setValue(0);
			iconScaleAnim.setValue(1);
		}

		prevStatusRef.current = currentStatus;
	}, [
		transaction.status,
		iconScaleAnim,
		greenBackgroundOpacity,
		checkmarkOpacity,
		activityOpacity,
	]);

	const handlePress = () => {
		onPress?.(transaction);
	};

	const formatTimestamp = (transaction: Transaction) => {
		// Use blockTime if available (for confirmed transactions), otherwise use createdAt
		const timestamp = transaction.blockTime || transaction.createdAt;
		const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffMinutes = Math.floor(diffMs / (1000 * 60));
		const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

		if (diffMinutes < 1) {
			return "Just now";
		} else if (diffMinutes < 60) {
			return `${diffMinutes}m ago`;
		} else if (diffHours < 24) {
			return `${diffHours}h ago`;
		} else {
			const diffDays = Math.floor(diffHours / 24);
			return `${diffDays}d ago`;
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "confirmed":
				return "success";
			case "failed":
				return "error";
			case "pending":
			case "sending":
			case "confirming":
				return "warning";
			default:
				return "muted";
		}
	};

	const getStatusText = (status: string) => {
		switch (status) {
			case "confirmed":
				return "Confirmed";
			case "failed":
				return "Failed";
			case "pending":
				return "Pending";
			case "sending":
				return "Sending";
			case "confirming":
				return "Confirming";
			default:
				return status;
		}
	};

	const getTransactionIcon = (type: string, metadata?: any) => {
		switch (type) {
			case "incoming_transfer":
				return "arrow-down-left"; // More vibrant incoming
			case "outgoing_transfer":
				return "arrow-up-right"; // More vibrant outgoing
			case "transfer": {
				// Legacy support: Check subtype to determine direction
				const subtype = metadata?.subtype;
				if (subtype === "incoming_transfer") {
					return "arrow-down-left"; // Incoming transfer
				} else {
					return "arrow-up-right"; // Outgoing transfer (default)
				}
			}
			case "mint":
				return "droplet"; // Token minting icon
			case "deposit":
				return "trending-up"; // More dynamic deposit icon
			case "withdrawal":
				return "trending-down"; // More dynamic withdrawal icon
			case "swap":
				return "repeat"; // Better swap icon
			case "trade":
				return "bar-chart-2"; // Better trading icon
			case "fee":
				return "credit-card";
			case "stake":
				return "lock"; // Better staking icon
			case "reward":
				return "award"; // More exciting reward icon
			case "program_interaction":
				return "zap"; // More dynamic program interaction
			case "account_creation":
				return "check-circle"; // Account successfully created icon
			case "route_creation":
				return "package"; // Better route creation icon
			case "unknown":
				return "help-circle";
			default:
				return "activity";
		}
	};

	const getTransactionTitle = (type: string, metadata?: any) => {
		switch (type) {
			case "incoming_transfer":
				return "Received";
			case "outgoing_transfer":
				return "Sent";
			case "transfer": {
				// Legacy support: Check subtype to determine direction
				const subtype = metadata?.subtype;
				if (subtype === "incoming_transfer") {
					return "Received";
				} else {
					return "Sent";
				}
			}
			case "mint":
				return "Minted";
			case "deposit":
				return "Deposited";
			case "withdrawal":
				return "Withdrew";
			case "swap":
				return "Swapped";
			case "trade":
				return "Traded";
			case "fee":
				return "Network Fee";
			case "stake":
				return "Staked";
			case "reward":
				return "Reward Earned";
			case "program_interaction":
				return "Smart Contract";
			case "account_creation":
				return "Welcome to Soljar!";
			case "route_creation":
				return "Route Created";
			case "unknown":
				return "Transaction";
			default:
				return "Transaction";
		}
	};

	// Get transaction direction and styling based on type
	const transactionStyling = useMemo(() => {
		// Handle status-based colors first
		if (
			transaction.status === "pending" ||
			transaction.status === "sending" ||
			transaction.status === "confirming"
		) {
			return {
				backgroundColor: "#F97316", // Vibrant orange for pending states
				isOutgoing: false, // Don't show +/- for pending
				showAmount: false,
			};
		}
		if (transaction.status === "failed") {
			return {
				backgroundColor: "#DC2626", // Deeper red for failed transactions
				isOutgoing: false,
				showAmount: false,
			};
		}

		// Handle confirmed transactions by type
		switch (transaction.type) {
			case "outgoing_transfer":
				return {
					backgroundColor: "#DC2626", // Deeper red for sent
					isOutgoing: true,
					showAmount: true,
				};

			case "incoming_transfer":
				return {
					backgroundColor: "#059669", // Deeper green for received
					isOutgoing: false,
					showAmount: true,
				};

			case "withdrawal":
				return {
					backgroundColor: "#DC2626", // Deeper red for withdrawals
					isOutgoing: true,
					showAmount: true,
				};

			case "deposit":
				return {
					backgroundColor: "#059669", // Deeper green for deposits
					isOutgoing: false,
					showAmount: true,
				};

			case "swap":
				return {
					backgroundColor: "#7C3AED", // Deeper purple for swaps
					isOutgoing: false,
					showAmount: false,
				};

			case "stake":
				return {
					backgroundColor: "#2563EB", // Deeper blue for staking
					isOutgoing: false,
					showAmount: true,
				};

			case "reward":
				return {
					backgroundColor: "#059669", // Green for rewards (positive)
					isOutgoing: false,
					showAmount: true,
				};

			case "fee":
				return {
					backgroundColor: "#DC2626", // Standard red for fees
					isOutgoing: true,
					showAmount: true,
				};

			case "program_interaction":
				return {
					backgroundColor: "#6B7280", // Medium gray for program interactions
					isOutgoing: false,
					showAmount: false,
				};

			case "account_creation":
				return {
					backgroundColor: "#2563EB", // Clean blue for account creation
					isOutgoing: false,
					showAmount: false,
				};

			case "route_creation":
				return {
					backgroundColor: "#7C3AED", // Purple for route creation
					isOutgoing: false,
					showAmount: false,
				};

			case "mint":
				return {
					backgroundColor: "#059669", // Green for minting (positive action)
					isOutgoing: false,
					showAmount: true,
				};

			case "transfer": {
				// Legacy support: Check subtype to determine direction
				const metadata = transaction.metadata as any;
				const subtype = metadata?.subtype;
				if (subtype === "incoming_transfer") {
					return {
						backgroundColor: "#10B981", // Green for incoming
						isOutgoing: false,
						showAmount: true,
					};
				} else {
					return {
						backgroundColor: "#EF4444", // Red for outgoing
						isOutgoing: true,
						showAmount: true,
					};
				}
			}

			case "unknown":
			default:
				return {
					backgroundColor: "#6B7280", // Gray for unknown
					isOutgoing: false,
					showAmount: false,
				};
		}
	}, [transaction.type, transaction.status, transaction.metadata]);

	// Format amount for display
	let formattedAmount = "0.00";

	if (transaction.amount) {
		// Check if amount is already in UI format (from backend sync) or in lamports (from local creation)
		const amount = parseFloat(transaction.amount);

		// If amount is very large (> 1000), it's likely in lamports and needs conversion
		// If amount is small (< 1000), it's likely already in UI format
		if (amount > 1000) {
			// Convert from lamports to UI amount
			const decimals = tokenMetadata?.decimals || 6;
			const uiAmount = lamportsToUiAmount(transaction.amount, decimals);
			formattedAmount = parseFloat(uiAmount).toFixed(decimals === 9 ? 4 : 2);
		} else {
			// Already in UI format, just format for display
			const decimals = tokenMetadata?.decimals || 6;
			formattedAmount = amount.toFixed(decimals === 9 ? 4 : 2);
		}
	}

	return (
		<Animated.View
			style={{
				opacity: entranceOpacity,
				transform: [
					{ translateY: entranceTranslateY },
					{ scale: entranceScale },
				],
			}}
		>
			<Button
				variant="ghost"
				size="auto"
				onPress={handlePress}
				style={{
					paddingVertical: 12,
					paddingHorizontal: 16,
				}}
			>
				<Box direction="row" alignItems="flex-start">
					{/* Left: Transaction Icon */}
					<Box style={{ marginRight: 12, position: "relative" }}>
						{/* Main transaction icon background */}
						<Animated.View
							style={{
								width: 40,
								height: 40,
								borderRadius: 20,
								backgroundColor: transactionStyling.backgroundColor,
								alignItems: "center",
								justifyContent: "center",
								transform: [{ scale: iconScaleAnim }],
							}}
						>
							{/* Green overlay for confirmation animation */}
							<Animated.View
								style={{
									position: "absolute",
									width: 40,
									height: 40,
									borderRadius: 20,
									backgroundColor: "#10B981",
									opacity: greenBackgroundOpacity,
								}}
							/>
							{/* Activity Indicator for pending/confirming states */}
							{(transaction.status === "pending" ||
								transaction.status === "sending" ||
								transaction.status === "confirming") && (
								<Animated.View style={{ opacity: activityOpacity }}>
									<ActivityIndicator size="small" color="white" />
								</Animated.View>
							)}

							{/* Checkmark for confirmed state (animated) */}
							<Animated.View
								style={{
									opacity: checkmarkOpacity,
									position: "absolute",
								}}
							>
								<Icon icon={Feather} name="check" size={20} color="white" />
							</Animated.View>

							{/* Default transaction icon for confirmed state (when animation completes) */}
							{transaction.status === "confirmed" && (
								<Animated.View
									style={{
										opacity: greenBackgroundOpacity.interpolate({
											inputRange: [0, 0.5, 1],
											outputRange: [1, 0, 0], // Fade out during animation, fade back in
										}),
									}}
								>
									<Icon
										icon={Feather}
										name={
											getTransactionIcon(
												transaction.type,
												transaction.metadata,
											) as any
										}
										size={20}
										color="white"
									/>
								</Animated.View>
							)}

							{/* Default transaction icon for failed/other states */}
							{transaction.status !== "confirmed" &&
								transaction.status !== "pending" &&
								transaction.status !== "sending" &&
								transaction.status !== "confirming" && (
									<Icon
										icon={Feather}
										name={
											getTransactionIcon(
												transaction.type,
												transaction.metadata,
											) as any
										}
										size={20}
										color="white"
									/>
								)}
						</Animated.View>

						{/* Small token icon overlay (bottom right) - only show for token-related transactions */}
						{transaction.type !== "account_creation" &&
							transaction.type !== "route_creation" &&
							transaction.type !== "program_interaction" && (
								<Box
									style={{
										position: "absolute",
										bottom: -4,
										right: -4,
										width: 18,
										height: 18,
										borderRadius: 9,
										backgroundColor: "white",
										alignItems: "center",
										justifyContent: "center",
										borderWidth: 1,
										borderColor: "rgba(0,0,0,0.1)",
									}}
								>
									<Avatar
										size={14}
										source={{
											uri: tokenMetadata?.token?.image || undefined,
										}}
									/>
								</Box>
							)}
					</Box>

					{/* Center: Transaction Details */}
					<Box style={{ flex: 1, minWidth: 0 }}>
						{/* Transaction title */}
						<Text
							size="md"
							weight="semibold"
							numberOfLines={1}
							style={{ marginBottom: 2 }}
						>
							{getTransactionTitle(transaction.type, transaction.metadata)}
							{transaction.type !== "account_creation" &&
								transaction.type !== "route_creation" &&
								transaction.type !== "program_interaction" && (
									<Text> {tokenMetadata?.name || "Token"}</Text>
								)}
						</Text>

						{/* Transaction details row */}
						<Box style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
							{/* Show sender/recipient for all transaction types, not just transfers */}
							{(() => {
								// Handle account creation specifically
								if (transaction.type === "account_creation") {
									return (
										<Text size="sm" mode="subtle">
											Soljar account created
										</Text>
									);
								}

								// Handle route creation specifically
								if (transaction.type === "route_creation") {
									return (
										<Text size="sm" mode="subtle">
											New route created successfully
										</Text>
									);
								}

								// Handle mint transactions specifically
								if (transaction.type === "mint") {
									return (
										<Text size="sm" mode="subtle">
											{transaction.senderAddress
												? `Minted by ${formatWalletAddress(
														transaction.senderAddress,
													)}`
												: "New tokens created"}
										</Text>
									);
								}

								// Handle new transfer types directly
								if (
									transaction.type === "incoming_transfer" &&
									transaction.senderAddress
								) {
									return (
										<Text size="sm" mode="subtle">
											From {formatWalletAddress(transaction.senderAddress)}
										</Text>
									);
								} else if (
									transaction.type === "outgoing_transfer" &&
									transaction.recipientAddress
								) {
									return (
										<Text size="sm" mode="subtle">
											To {formatWalletAddress(transaction.recipientAddress)}
										</Text>
									);
								}

								// Legacy support for old "transfer" type with metadata
								const metadata = transaction.metadata as any;
								const isIncoming = metadata?.subtype === "incoming_transfer";

								if (transaction.type === "transfer") {
									if (isIncoming && transaction.senderAddress) {
										return (
											<Text size="sm" mode="subtle">
												From {formatWalletAddress(transaction.senderAddress)}
											</Text>
										);
									} else if (!isIncoming && transaction.recipientAddress) {
										return (
											<Text size="sm" mode="subtle">
												To {formatWalletAddress(transaction.recipientAddress)}
											</Text>
										);
									}
								}
								// Fallback: show whatever address we have (for any transaction type)
								if (
									transaction.senderAddress &&
									transaction.senderAddress !== user?.vault
								) {
									return (
										<Text size="sm" mode="subtle">
											From {formatWalletAddress(transaction.senderAddress)}
										</Text>
									);
								} else if (
									transaction.recipientAddress &&
									transaction.recipientAddress !== user?.vault
								) {
									return (
										<Text size="sm" mode="subtle">
											To {formatWalletAddress(transaction.recipientAddress)}
										</Text>
									);
								}

								return null;
							})()}

							{transaction.status !== "confirmed" && (
								<>
									<Text size="sm" mode="subtle">
										•
									</Text>
									<Text
										size="sm"
										mode={getStatusColor(transaction.status) as any}
										weight="medium"
									>
										{getStatusText(transaction.status)}
									</Text>
								</>
							)}
						</Box>
					</Box>

					{/* Right: Amount and Time */}
					<Box style={{ alignItems: "flex-end", marginLeft: 12 }}>
						{transactionStyling.showAmount && (
							<Text
								size="md"
								weight="bold"
								mode={transactionStyling.isOutgoing ? "error" : "success"}
							>
								{transactionStyling.isOutgoing ? "-" : "+"}${formattedAmount}
							</Text>
						)}
						<Text size="sm" mode="subtle" style={{ marginTop: 2 }}>
							{formatTimestamp(transaction)}
						</Text>
					</Box>
				</Box>
			</Button>
		</Animated.View>
	);
};
