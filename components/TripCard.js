import { View, Text, StyleSheet, TouchableOpacity, TouchableHighlight } from "react-native";

import { formatTripDates } from "../data/trips";

// Card for one camping trip (Home and My Trips screens).
// Expects a trip from getTripsWithDestinations(), i.e. with
// `destination` and `status` attached. If onPress is given, the card
// becomes pressable and shows a "Check weather" link.
export default function TripCard({ trip, onPress }) {
    const destination = trip.destination;
    const isUpcoming = trip.status === "Upcoming";
    const canPress = Boolean(onPress && destination);

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={canPress ? 0.8 : 1}
            onPress={canPress ? onPress : undefined}
            disabled={!canPress}
            accessibilityRole={canPress ? "button" : undefined}
        >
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
                        : "Location unavailable"}
                </Text>
                <Text style={styles.date}>{formatTripDates(trip)}</Text>

                {canPress ? <Text style={styles.link}>Check weather →</Text> : null}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        padding: 15,
        borderRadius: 14,
        marginBottom: 12,
        elevation: 2,
    },
    cardPressed: {
        opacity: 0.85,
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
    link: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#285943",
        marginTop: 6,
    },
});
