import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    ScrollView,
    Pressable,
    Alert,
    ActivityIndicator,
    RefreshControl,
} from "react-native";

import Header from "../components/Header";
import StatusMessage from "../components/StatusMessage";
import {
    fetchPackingItems,
    addPackingItem,
    togglePackingItem,
    deletePackingItem,
} from "../redux/slices/packingSlice";
import { selectPackingItems, selectPackingItemsByCategory } from "../redux/selectors";
import {
    PACKING_CATEGORIES,
    MAX_ITEM_NAME_LENGTH,
    validatePackingItem,
} from "../utils/packingUtils";

// Shows a failed Firestore operation to the user. Thunks reject with a
// readable string; a "ConditionError" means the action was skipped on
// purpose (e.g. a second tap while the item is still saving).
function showError(title, error) {
    if (error?.name === "ConditionError") {
        return;
    }
    Alert.alert(title, typeof error === "string" ? error : "Please try again.");
}

export default function PackingScreen() {
    const dispatch = useDispatch();

    const items = useSelector(selectPackingItems);
    const itemsByCategory = useSelector(selectPackingItemsByCategory);
    const status = useSelector((state) => state.packing.status);
    const loadError = useSelector((state) => state.packing.error);
    const isAdding = useSelector((state) => state.packing.isAdding);
    const pendingIds = useSelector((state) => state.packing.pendingIds);

    // Form input stays as local state; the checklist itself lives in Redux.
    const [newItem, setNewItem] = useState("");
    const [selectedCategory, setSelectedCategory] = useState(PACKING_CATEGORIES[0]);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const packedCount = items.filter((item) => item.packed).length;

    const addItem = async () => {
        if (isAdding || status !== "succeeded") {
            return;
        }

        const validationError = validatePackingItem(newItem, selectedCategory, items);

        if (validationError) {
            Alert.alert("Can't add item", validationError);
            return;
        }

        try {
            await dispatch(
                addPackingItem({ name: newItem, category: selectedCategory })
            ).unwrap();
            setNewItem("");
        } catch (error) {
            showError("Couldn't add item", error);
        }
    };

    const toggleItem = async (id) => {
        try {
            await dispatch(togglePackingItem(id)).unwrap();
        } catch (error) {
            showError("Couldn't update item", error);
        }
    };

    const deleteItem = (item) => {
        Alert.alert("Delete item?", `Remove "${item.name}" from your checklist?`, [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    try {
                        await dispatch(deletePackingItem(item.id)).unwrap();
                    } catch (error) {
                        showError("Couldn't delete item", error);
                    }
                },
            },
        ]);
    };

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await dispatch(fetchPackingItems());
        setIsRefreshing(false);
    };

    function renderChecklist() {
        if ((status === "idle" || status === "loading") && !isRefreshing) {
            return <StatusMessage type="loading" message="Loading your checklist..." />;
        }
        if (status === "failed") {
            return (
                <StatusMessage type="error" message={loadError} onRetry={() => dispatch(fetchPackingItems())} />
            );
        }

        return (
            <>
                <Text style={styles.progressText}>
                    {packedCount} of {items.length} items packed
                </Text>

                {PACKING_CATEGORIES.map((category) => {
                    const categoryItems = itemsByCategory[category] || [];

                    return (
                        <View key={category} style={styles.categorySection}>
                            <Text style={styles.sectionTitle}>{category}</Text>

                            {categoryItems.length > 0 ? (
                                categoryItems.map((item) => {
                                    const isPending = pendingIds.includes(item.id);

                                    return (
                                        <View
                                            key={item.id}
                                            style={[
                                                styles.itemRow,
                                                isPending && styles.itemRowPending,
                                            ]}
                                        >
                                            <Pressable
                                                style={styles.itemMain}
                                                onPress={() => toggleItem(item.id)}
                                                disabled={isPending}
                                                accessibilityRole="checkbox"
                                                accessibilityState={{ checked: item.packed }}
                                            >
                                                <Text style={styles.checkbox}>
                                                    {item.packed ? "☑" : "☐"}
                                                </Text>

                                                <Text
                                                    style={[
                                                        styles.itemName,
                                                        item.packed && styles.packedItem,
                                                    ]}
                                                >
                                                    {item.name}
                                                </Text>
                                            </Pressable>

                                            {isPending ? (
                                                <ActivityIndicator size="small" color="#285943" />
                                            ) : (
                                                <Pressable
                                                    onPress={() => deleteItem(item)}
                                                    accessibilityRole="button"
                                                    accessibilityLabel={`Delete ${item.name}`}
                                                >
                                                    <Text style={styles.deleteText}>Delete</Text>
                                                </Pressable>
                                            )}
                                        </View>
                                    );
                                })
                            ) : (
                                <Text style={styles.emptyText}>No items yet.</Text>
                            )}
                        </View>
                    );
                })}
            </>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            refreshControl={
                <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={handleRefresh}
                    colors={["#285943"]}
                    tintColor="#285943"
                />
            }
        >
            <Header
                title="Packing Checklist"
                subtitle="Make sure you have everything for your trip."
            />

            <Text style={styles.sectionTitle}>Add a new item</Text>

            <TextInput
                style={styles.input}
                placeholder="Enter item name..."
                value={newItem}
                onChangeText={setNewItem}
                maxLength={MAX_ITEM_NAME_LENGTH}
                returnKeyType="done"
                onSubmitEditing={addItem}
                editable={!isAdding}
            />
            <Text style={styles.inputHint}>
                {newItem.length}/{MAX_ITEM_NAME_LENGTH}
            </Text>

            <Text style={styles.categoryLabel}>Category:</Text>

            <View style={styles.categorySelector}>
                {PACKING_CATEGORIES.map((category) => (
                    <Pressable
                        key={category}
                        onPress={() => setSelectedCategory(category)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: selectedCategory === category }}
                    >
                        <Text
                            style={[
                                styles.categoryOption,
                                selectedCategory === category &&
                                styles.selectedCategory,
                            ]}
                        >
                            {category}
                        </Text>
                    </Pressable>
                ))}
            </View>

            <Pressable
                style={[
                    styles.addButton,
                    (isAdding || status !== "succeeded") && styles.addButtonDisabled,
                ]}
                onPress={addItem}
                disabled={isAdding || status !== "succeeded"}
            >
                <Text style={styles.addButtonText}>
                    {isAdding ? "Adding..." : "+ Add item"}
                </Text>
            </Pressable>

            <View style={styles.divider} />

            {renderChecklist()}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F7F2",
    },
    content: {
        padding: 16,
        paddingBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#285943",
        marginBottom: 10,
    },
    input: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CCCCCC",
        padding: 11,
        borderRadius: 5,
        fontSize: 14,
    },
    categoryLabel: {
        fontSize: 14,
        color: "#555555",
        marginTop: 15,
        marginBottom: 8,
    },
    categorySelector: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
    },
    categoryOption: {
        color: "#666666",
        paddingVertical: 7,
        fontSize: 13,
    },
    selectedCategory: {
        color: "#285943",
        fontWeight: "bold",
        textDecorationLine: "underline",
    },
    addButton: {
        backgroundColor: "#285943",
        padding: 11,
        borderRadius: 5,
        alignItems: "center",
        alignSelf: "flex-start",
        marginTop: 15,
    },
    addButtonDisabled: {
        opacity: 0.6,
    },
    addButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
    },
    inputHint: {
        fontSize: 12,
        color: "#777777",
        marginTop: 4,
        textAlign: "right",
    },
    progressText: {
        fontSize: 14,
        color: "#285943",
        fontWeight: "bold",
        marginBottom: 15,
    },
    itemRowPending: {
        opacity: 0.5,
    },
    divider: {
        borderBottomWidth: 1,
        borderBottomColor: "#D5DAD2",
        marginVertical: 25,
    },
    categorySection: {
        marginBottom: 25,
    },
    itemRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#D5DAD2",
    },
    itemMain: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    checkbox: {
        fontSize: 22,
        color: "#285943",
        marginRight: 10,
    },
    itemName: {
        fontSize: 14,
        color: "#24352B",
    },
    packedItem: {
        textDecorationLine: "line-through",
        color: "#929C92",
    },
    deleteText: {
        color: "#A66B61",
        fontSize: 12,
        padding: 6,
    },
    emptyText: {
        fontSize: 13,
        color: "#777777",
        marginTop: 5,
    },
});