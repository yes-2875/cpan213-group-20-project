import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

const CATEGORY_ICONS = {
    Forest: "🌲",
    Mountain: "🏔️",
    Water: "🏞️",
};

// Horizontal card for a featured destination (Home screen).
// Expects a destination object from the Redux destinations state.
export default function LocationCard({ destination, onPress }) {
    const icon = CATEGORY_ICONS[destination.category] || "🏕️";

    return (
        <TouchableOpacity activeOpacity={0.8}
            style={styles.card}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={`View weather for ${destination.name}`}
        >
            <View style={styles.imagePlaceholder}>
                <Text style={styles.emoji}>{icon}</Text>
                {destination.category ? (
                    <Text style={styles.category}>{destination.category}</Text>
                ) : null}
            </View>

            <View style={styles.details}>
                <Text style={styles.name} numberOfLines={1}>
                    {destination.name}
                </Text>
                <Text style={styles.province}>{destination.province}</Text>
                <Text style={styles.description} numberOfLines={2}>
                    {destination.description}
                </Text>
                <Text style={styles.link}>View weather →</Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        margin: 5,
        width: 235,
        overflow: "hidden",
        elevation: 2,
    },
    imagePlaceholder: {
        height: 105,
        backgroundColor: "#DCE8D8",
        justifyContent: "center",
        alignItems: "center",
    },
    emoji: {
        fontSize: 45,
    },
    category: {
        position: "absolute",
        top: 10,
        left: 10,
        backgroundColor: "#FFFFFF",
        color: "#285943",
        fontSize: 12,
        fontWeight: "bold",
        paddingVertical: 3,
        paddingHorizontal: 8,
        borderRadius: 10,
        overflow: "hidden",
    },
    details: {
        padding: 14,
    },
    name: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#24352B",
    },
    province: {
        fontSize: 13,
        color: "#738174",
        marginTop: 4,
    },
    description: {
        fontSize: 13,
        color: "#68756B",
        marginTop: 8,
    },
    link: {
        color: "#285943",
        fontWeight: "bold",
        marginTop: 12,
    },
});
