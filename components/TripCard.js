import { View, Text, StyleSheet, Pressable, ActivityIndicator } from "react-native";

import { formatTripDates } from "../utils/tripUtils";

// Card for one camping trip (Home and My Trips screens).
// Expects a trip from selectTripsWithDestinations(), i.e. with
// `destination` and `status` attached.
//
// The card itself is not pressable. Each action is its own control and is
// only shown when its handler is passed:
//   onViewWeather -> "Check weather →" link (hidden if the destination is missing)
//   onEdit        -> "Edit" button
//   onDelete      -> "Delete" button
//   isPending     -> the trip is being saved/deleted; disables every action
export default function TripCard({ trip, onViewWeather, onEdit, onDelete, isPending = false }) {
    const destination = trip.destination;
    const isUpcoming = trip.status === "Upcoming";
    const showWeatherLink = Boolean(onViewWeather && destination);
    const showActions = Boolean(onEdit || onDelete);

    return (
        <View style={[styles.card, isPending && styles.cardPending]}>
            <View style={styles.mainRow}>
                <View style={styles.iconContainer}>
                    <Text style={styles.icon}>⛺</Text>
                </View>

                <View style={styles.details}>
                    <View style={styles.titleRow}>
                        <Text style={styles.title} numberOfLines={1}>
                            {trip.title}
                        </Text>
                        <Text
                            style={[
                                styles.status,
                                isUpcoming ? styles.statusUpcoming : styles.statusPast,
                            ]}
                        >
                            {trip.status}
                        </Text>
                    </View>

                    <Text style={styles.location}>
                        {destination
                            ? `${destination.name}, ${destination.province}`
                            : "Location unavailable – edit this trip to choose a destination"}
                    </Text>
                    <Text style={styles.date}>{formatTripDates(trip)}</Text>

                    {showWeatherLink && (
                        <Pressable onPress={onViewWeather} disabled={isPending} hitSlop={8}
                            style={styles.linkButton}
                            accessibilityRole="link"
                            accessibilityLabel={`Check weather for ${destination.name}`} >
                            {({ pressed }) => (
                                <Text style={[styles.link, pressed && styles.pressed]}> Check weather → </Text>
                            )}
                        </Pressable>
                    )}
                </View>
            </View>

            {showActions && ( <View style={styles.actionsRow}>
                {isPending && ( <ActivityIndicator size="small" color="#285943" /> )}

                {onEdit && (
                    <Pressable onPress={onEdit} disabled={isPending} hitSlop={6}
                        style={({ pressed }) => [
                            styles.actionButton,
                            styles.editButton,
                            pressed && styles.pressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${trip.title}`}
                    >
                        <Text style={styles.editText}>Edit</Text>
                    </Pressable>
                )}

                {onDelete && (
                    <Pressable onPress={onDelete} disabled={isPending} hitSlop={6}
                        style={({ pressed }) => [
                            styles.actionButton,
                            styles.deleteButton,
                            pressed && styles.pressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Delete ${trip.title}`}
                    >
                        <Text style={styles.deleteText}>Delete</Text>
                    </Pressable>
                )}
            </View> )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFFFFF",
        padding: 15,
        borderRadius: 14,
        marginBottom: 12,
        elevation: 2,
    },
    cardPending: {
        opacity: 0.6,
    },
    mainRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    iconContainer: {
        width: 50,
        height: 50,
        backgroundColor: "#E6EDDF",
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
    },
    icon: {
        fontSize: 25,
    },
    details: {
        marginLeft: 14,
        flex: 1,
    },
    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    title: {
        flex: 1,
        fontSize: 16,
        fontWeight: "bold",
        color: "#24352B",
        marginRight: 8,
    },
    status: {
        fontSize: 11,
        fontWeight: "bold",
        paddingVertical: 2,
        paddingHorizontal: 8,
        borderRadius: 10,
        overflow: "hidden",
    },
    statusUpcoming: {
        backgroundColor: "#DCE8D8",
        color: "#285943",
    },
    statusPast: {
        backgroundColor: "#ECECEC",
        color: "#555555",
    },
    location: {
        fontSize: 13,
        color: "#555555",
        marginTop: 4,
    },
    date: {
        fontSize: 13,
        color: "#68756B",
        marginTop: 3,
    },
    linkButton: {
        alignSelf: "flex-start",
        marginTop: 6,
    },
    link: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#285943",
    },
    actionsRow: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        borderTopWidth: 1,
        borderTopColor: "#ECEFE9",
        marginTop: 12,
        paddingTop: 10,
        gap: 10,
    },
    actionButton: {
        paddingVertical: 6,
        paddingHorizontal: 16,
        borderRadius: 8,
        borderWidth: 1,
    },
    editButton: {
        borderColor: "#285943",
    },
    editText: {
        color: "#285943",
        fontSize: 13,
        fontWeight: "bold",
    },
    deleteButton: {
        borderColor: "#A33A2C",
    },
    deleteText: {
        color: "#A33A2C",
        fontSize: 13,
        fontWeight: "bold",
    },
    pressed: {
        opacity: 0.6,
    },
});
