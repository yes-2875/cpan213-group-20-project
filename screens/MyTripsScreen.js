import { useState } from "react";
import { useSelector } from "react-redux";
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from "react-native";

import Header from "../components/Header";
import TripCard from "../components/TripCard";
import { getWeatherParams } from "../data/destinations";
import { getTripStatus } from "../data/trips";

export default function MyTripsScreen({ navigation }) {
    const [selectedTab, setSelectedTab] = useState("Upcoming");

    const savedTrips = useSelector((state) => state.app.trips);
    const destinations = useSelector((state) => state.app.destinations);

    const trips = savedTrips.map((trip) => ({
        ...trip,
        destination: destinations.find(
            (destination) => destination.id === trip.destinationId
        ),
        status: getTripStatus(trip),
    }));

    const filteredTrips = trips.filter(
        (trip) => trip.status === selectedTab
    );

    const handleAddTrip = () => {
        Alert.alert(
            "Plan a Trip",
            "The trip creation feature will be added soon!"
        );
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <Header
                title="My Trips"
                subtitle="All your camping adventures in one place."
            />

            <Text style={styles.totalText}>
                Total trips: {trips.length}
            </Text>

            <View style={styles.tabs}>
                <Pressable
                    onPress={() => setSelectedTab("Upcoming")}
                    style={styles.tab}
                >
                    <Text
                        style={[
                            styles.tabText,
                            selectedTab === "Upcoming" && styles.activeTab,
                        ]}
                    >
                        Upcoming
                    </Text>
                </Pressable>

                <Pressable
                    onPress={() => setSelectedTab("Past")}
                    style={styles.tab}
                >
                    <Text
                        style={[
                            styles.tabText,
                            selectedTab === "Past" && styles.activeTab,
                        ]}
                    >
                        Past trips
                    </Text>
                </Pressable>
            </View>

            <Text style={styles.sectionTitle}>
                {selectedTab === "Upcoming"
                    ? "Your next adventures"
                    : "Your previous adventures"}
            </Text>

            <Text style={styles.tripCount}>
                {filteredTrips.length} trips
            </Text>

            {filteredTrips.length > 0 ? (
                filteredTrips.map((trip) => (
                    <TripCard
                        key={trip.id}
                        trip={trip}
                        onPress={
                            trip.status === "Upcoming"
                                ? () =>
                                    navigation.navigate(
                                        "Weather",
                                        getWeatherParams(trip.destination)
                                    )
                                : undefined
                        }
                    />
                ))
            ) : (
                <Text style={styles.emptyText}>
                    No trips yet. Your camping adventures will appear here.
                </Text>
            )}

            <Pressable
                style={styles.addButton}
                onPress={handleAddTrip}
            >
                <Text style={styles.addButtonText}>
                    + Plan a Trip
                </Text>
            </Pressable>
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
    },
    totalText: {
        fontSize: 15,
        color: "#285943",
        marginBottom: 20,
    },
    tabs: {
        flexDirection: "row",
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#CCCCCC",
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: "center",
    },
    tabText: {
        fontSize: 15,
        color: "#666666",
    },
    activeTab: {
        color: "#285943",
        fontWeight: "bold",
        textDecorationLine: "underline",
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#24352B",
    },
    tripCount: {
        fontSize: 13,
        color: "#666666",
        marginTop: 5,
        marginBottom: 10,
    },
    emptyText: {
        fontSize: 14,
        color: "#666666",
        marginTop: 15,
    },
    addButton: {
        backgroundColor: "#285943",
        padding: 12,
        alignItems: "center",
        borderRadius: 5,
        marginTop: 25,
        alignSelf: "flex-start",
    },
    addButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
    },
});