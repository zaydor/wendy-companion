import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	Modal,
	FlatList,
	Animated,
	Dimensions,
	TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRef, useEffect } from 'react';

export const DeviceModal = ({
	visible,
	onClose,
	devices,
	onSelect,
	activeId,
	colors,
}: any) => {
	const slideAnim = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		if (visible) {
			slideAnim.setValue(0);
			Animated.spring(slideAnim, {
				toValue: 1,
				useNativeDriver: true,
				bounciness: 5,
			}).start();
		}
	}, [visible, slideAnim]);

	const translateY = slideAnim.interpolate({
		inputRange: [0, 1],
		outputRange: [Dimensions.get('window').height, 0],
	});

	return (
		<Modal
			visible={visible}
			transparent
			animationType='fade'
			onRequestClose={onClose}
		>
			<TouchableWithoutFeedback onPress={onClose}>
				<View style={styles.modalOverlay}>
					<TouchableWithoutFeedback>
						<Animated.View
							style={[
								styles.modalContent,
								{
									backgroundColor: colors.cardBackground,
									transform: [{ translateY }],
								},
							]}
						>
							<Text style={[styles.modalTitle, { color: colors.text }]}>
								Connect to a device
							</Text>
							<FlatList
								data={devices}
								keyExtractor={(d) => d.id}
								renderItem={({ item }) => (
									<TouchableOpacity
										style={styles.deviceItem}
										onPress={() => {
											onSelect(item.id);
											onClose();
										}}
									>
										<Ionicons
											name={
												item.type === 'Smartphone'
													? 'phone-portrait-outline'
													: 'laptop-outline'
											}
											size={24}
											color={
												item.id === activeId ? colors.primary : colors.text
											}
										/>
										<Text
											style={[
												styles.deviceText,
												{
													color:
														item.id === activeId ? colors.primary : colors.text,
												},
											]}
										>
											{item.name}
										</Text>
										{item.id === activeId && (
											<Ionicons
												name='volume-high'
												size={20}
												color={colors.primary}
											/>
										)}
									</TouchableOpacity>
								)}
							/>
						</Animated.View>
					</TouchableWithoutFeedback>
				</View>
			</TouchableWithoutFeedback>
		</Modal>
	);
};

const styles = StyleSheet.create({
	modalOverlay: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.5)',
		justifyContent: 'flex-end',
	},
	modalContent: {
		borderTopLeftRadius: 20,
		borderTopRightRadius: 20,
		padding: 20,
		maxHeight: '50%',
		paddingBottom: 40,
	},
	modalTitle: {
		fontSize: 18,
		fontWeight: 'bold',
		marginBottom: 16,
		textAlign: 'center',
	},
	deviceItem: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingVertical: 16,
		gap: 12,
	},
	deviceText: {
		fontSize: 16,
		flex: 1,
	},
});
