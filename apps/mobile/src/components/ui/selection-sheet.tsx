import type { MaterialCommunityIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Pressable } from "react-native";
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withSpring,
} from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import { selection } from "../utils/haptics";
import PopupModal from "./popup-modal";
import { Box } from "./primitives/box";
import { Icon } from "./primitives/icon";
import { BodySmall, H3 } from "./typography";

type SelectionSheetProps = {
	children?: React.ReactNode;
	title?: string;
	onClose?: () => void;
};

interface SelectionItemWithIconProps {
	icon: typeof MaterialCommunityIcons;
	iconName: ComponentProps<typeof MaterialCommunityIcons>["name"];
	title: string;
	description: string;
	onPress?: () => void;
}

const SelectionItemWithIcon = ({
	icon,
	iconName,
	title,
	description,
	onPress,
}: SelectionItemWithIconProps) => {
	return (
		<SelectionSheetItem onPress={onPress}>
			<Box direction="row" gap="md" alignItems="center">
				<Box rounded="md" style={styles.iconContainer} center background="base">
					<Icon icon={icon} name={iconName} size={24} />
				</Box>
				<Box>
					<H3>{title}</H3>
					<BodySmall>{description}</BodySmall>
				</Box>
			</Box>
		</SelectionSheetItem>
	);
};

const SelectionSheet: React.FC<SelectionSheetProps> & {
	Item: typeof SelectionSheetItem;
	ItemWithIcon: typeof SelectionItemWithIcon;
} = ({ children, title, onClose }) => {
	return (
		<>
			<PopupModal title={title} onClose={onClose}>
				{children}
			</PopupModal>
		</>
	);
};

const SelectionSheetItem = ({
	children,
	onPress,
}: {
	children?: React.ReactNode;
	onPress?: () => void;
}) => {
	const scale = useSharedValue(1);

	const handlePressIn = () => {
		selection();
		scale.value = withSpring(0.97, {
			damping: 20,
			stiffness: 300,
		});
	};

	const handlePressOut = () => {
		scale.value = withSpring(1, {
			damping: 20,
			stiffness: 300,
		});
	};

	const animatedStyle = useAnimatedStyle(() => ({
		transform: [{ scale: scale.value }],
	}));

	return (
		<Pressable
			onPressIn={handlePressIn}
			onPressOut={handlePressOut}
			onPress={onPress}
		>
			<Animated.View style={[animatedStyle]}>
				<Box direction="row" p="md" rounded="xl" background="subtle">
					{children}
				</Box>
			</Animated.View>
		</Pressable>
	);
};

SelectionSheet.Item = SelectionSheetItem;
SelectionSheet.ItemWithIcon = SelectionItemWithIcon;

export default SelectionSheet;

const styles = StyleSheet.create(() => ({
	item: {},
	iconContainer: {
		width: 45,
		height: 45,
	},
}));
