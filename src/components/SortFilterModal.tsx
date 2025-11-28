import {
	Modal,
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	ScrollView,
	TouchableWithoutFeedback,
} from 'react-native';
import { useTheme } from '../features/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';

interface SortFilterModalProps {
	visible: boolean;
	onClose: () => void;
	sortOrder: 'asc' | 'desc';
	setSortOrder: (order: 'asc' | 'desc') => void;
	filterYear: string | null;
	setFilterYear: (year: string | null) => void;
	filterUser: string | null;
	setFilterUser: (user: string | null) => void;
	availableYears: string[];
	availableUsers: string[];
}

export const SortFilterModal = ({
	visible,
	onClose,
	sortOrder,
	setSortOrder,
	filterYear,
	setFilterYear,
	filterUser,
	setFilterUser,
	availableYears,
	availableUsers,
}: SortFilterModalProps) => {
	const { colors } = useTheme();

	return (
		<Modal
			visible={visible}
			transparent
			animationType='fade'
			onRequestClose={onClose}
		>
			<TouchableWithoutFeedback onPress={onClose}>
				<View style={styles.overlay}>
					<TouchableWithoutFeedback>
						<View
							style={[
								styles.content,
								{ backgroundColor: colors.cardBackground },
							]}
						>
							<View style={styles.header}>
								<Text style={[styles.title, { color: colors.text }]}>
									Sort & Filter
								</Text>
								<TouchableOpacity onPress={onClose}>
									<Ionicons name='close' size={24} color={colors.text} />
								</TouchableOpacity>
							</View>

							<ScrollView style={styles.scroll}>
								{/* Sort Section */}
								<Text style={[styles.sectionTitle, { color: colors.text }]}>
									Sort Order
								</Text>
								<View style={styles.row}>
									<TouchableOpacity
										style={[
											styles.chip,
											sortOrder === 'asc' && {
												backgroundColor: colors.primary,
											},
											{ borderColor: colors.border },
										]}
										onPress={() => setSortOrder('asc')}
									>
										<Text
											style={[
												styles.chipText,
												{
													color:
														sortOrder === 'asc' ? '#fff' : colors.textSecondary,
												},
											]}
										>
											Oldest First
										</Text>
									</TouchableOpacity>
									<TouchableOpacity
										style={[
											styles.chip,
											sortOrder === 'desc' && {
												backgroundColor: colors.primary,
											},
											{ borderColor: colors.border },
										]}
										onPress={() => setSortOrder('desc')}
									>
										<Text
											style={[
												styles.chipText,
												{
													color:
														sortOrder === 'desc'
															? '#fff'
															: colors.textSecondary,
												},
											]}
										>
											Newest First
										</Text>
									</TouchableOpacity>
								</View>

								{/* Year Filter */}
								<Text style={[styles.sectionTitle, { color: colors.text }]}>
									Filter by Year
								</Text>
								<View style={styles.row}>
									<TouchableOpacity
										style={[
											styles.chip,
											filterYear === null && {
												backgroundColor: colors.primary,
											},
											{ borderColor: colors.border },
										]}
										onPress={() => setFilterYear(null)}
									>
										<Text
											style={[
												styles.chipText,
												{
													color:
														filterYear === null ? '#fff' : colors.textSecondary,
												},
											]}
										>
											All Years
										</Text>
									</TouchableOpacity>
									{availableYears.map((year) => (
										<TouchableOpacity
											key={year}
											style={[
												styles.chip,
												filterYear === year && {
													backgroundColor: colors.primary,
												},
												{ borderColor: colors.border },
											]}
											onPress={() => setFilterYear(year)}
										>
											<Text
												style={[
													styles.chipText,
													{
														color:
															filterYear === year
																? '#fff'
																: colors.textSecondary,
													},
												]}
											>
												{year}
											</Text>
										</TouchableOpacity>
									))}
								</View>

								{/* User Filter */}
								<Text style={[styles.sectionTitle, { color: colors.text }]}>
									Filter by User
								</Text>
								<View style={styles.row}>
									<TouchableOpacity
										style={[
											styles.chip,
											filterUser === null && {
												backgroundColor: colors.primary,
											},
											{ borderColor: colors.border },
										]}
										onPress={() => setFilterUser(null)}
									>
										<Text
											style={[
												styles.chipText,
												{
													color:
														filterUser === null ? '#fff' : colors.textSecondary,
												},
											]}
										>
											All Users
										</Text>
									</TouchableOpacity>
									{availableUsers.map((user) => (
										<TouchableOpacity
											key={user}
											style={[
												styles.chip,
												filterUser === user && {
													backgroundColor: colors.primary,
												},
												{ borderColor: colors.border },
											]}
											onPress={() => setFilterUser(user)}
										>
											<Text
												style={[
													styles.chipText,
													{
														color:
															filterUser === user
																? '#fff'
																: colors.textSecondary,
													},
												]}
											>
												{user}
											</Text>
										</TouchableOpacity>
									))}
								</View>
							</ScrollView>
						</View>
					</TouchableWithoutFeedback>
				</View>
			</TouchableWithoutFeedback>
		</Modal>
	);
};

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.5)',
		justifyContent: 'center',
		padding: 20,
	},
	content: {
		borderRadius: 12,
		padding: 20,
		maxHeight: '80%',
	},
	header: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: 20,
	},
	title: {
		fontSize: 20,
		fontWeight: 'bold',
	},
	scroll: {
		maxHeight: 400,
	},
	sectionTitle: {
		fontSize: 16,
		fontWeight: '600',
		marginTop: 16,
		marginBottom: 12,
	},
	row: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8,
	},
	chip: {
		paddingHorizontal: 12,
		paddingVertical: 8,
		borderRadius: 20,
		borderWidth: 1,
		marginBottom: 8,
	},
	chipText: {
		fontSize: 14,
		fontWeight: '500',
	},
});
