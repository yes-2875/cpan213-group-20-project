import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";

// Shows a loading, error or empty state for a section of a screen.
//   type="loading"  -> spinner + message
//   type="error"    -> message + optional "Try again" button (onRetry)
//   type="empty"    -> plain message
export default function StatusMessage({ type, message, onRetry }) {
    if (type === "loading") {
        return (
            <View style={styles.row}>
                <ActivityIndicator size="small" color="#285943" />
                <Text style={styles.loadingText}>{message || "Loading..."}</Text>
            </View>
        );
    }

    if (type === "error") {
        return (
            <View style={styles.errorBox}>
                <Text style={styles.errorText}>{message}</Text>
                {onRetry ? (
                    <TouchableOpacity onPress={onRetry} accessibilityRole="button">
                        <Text style={styles.retryText}>Try again</Text>
                    </TouchableOpacity>
                ) : null}
            </View>
        );
    }

    return <Text style={styles.emptyText}>{message}</Text>;
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
    },
    loadingText: {
        fontSize: 14,
        color: "#666666",
        marginLeft: 10,
    },
    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FBEAEA",
        borderRadius: 8,
        padding: 12,
        marginBottom: 10,
    },
    errorText: {
        flex: 1,
        color: "#8A1C1C",
        fontSize: 13,
        marginRight: 10,
    },
    retryText: {
        color: "#285943",
        fontSize: 14,
        fontWeight: "bold",
    },
    emptyText: {
        fontSize: 14,
        color: "#666666",
        marginVertical: 10,
    },
});
