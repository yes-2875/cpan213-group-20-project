import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useSelector } from "react-redux";

import Header from "../components/Header";
import LocationCard from "../components/LocationCard";
import TripCard from "../components/TripCard";

import { getWeatherParams } from "../data/destinations";
import { getTripStatus } from "../data/trips";

const UPCOMING_TRIPS_SHOWN = 2;

export default function HomeScreen({ navigation }) {
    const destinations = useSelector((state) => state.app.destinations);
    const trips = useSelector((state) => state.app.trips);

    const featuredDestinations = destinations.filter(
        (destination) => destination.featured
    );

    const upcomingTrips = trips
        .map((trip) => ({
            ...trip,
            destination: destinations.find(
                (destination) => destination.id === trip.destinationId
            ),
            status: getTripStatus(trip),
        }))
        .filter(
            (trip) => trip.status === "Upcoming" && trip.destination
        )
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .slice(0, UPCOMING_TRIPS_SHOWN);

    const openWeather = (destination) => {
        navigation.navigate("Weather", getWeatherParams(destination));
    };
    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Header
                    title="Welcome to CampMate!"
                    subtitle="Plan your next camping adventure."
                />

                <Text style={styles.welcomeTitle}>Explore Nature</Text>
                <Text style={styles.welcomeText}>
                    Find camping locations and prepare for your next trip.
                </Text>

                <TouchableOpacity activeOpacity={0.6}
                    onPress={() => navigation.navigate("Explore")}
                    style={styles.button}
                >
                    <Text style={styles.buttonText}>Explore Locations</Text>
                </TouchableOpacity>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Featured Locations</Text>
                    <TouchableOpacity onPress={() => navigation.navigate("Explore")}>
                        <Text style={styles.seeAll}>See all</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {featuredDestinations.map((destination) => (
                        <LocationCard
                            key={destination.id}
                            destination={destination}
                            onPress={() => openWeather(destination)}
                        />
                    ))}
                </ScrollView>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Upcoming Trips</Text>
                    <TouchableOpacity onPress={() => navigation.navigate("My Trips")}>
                        <Text style={styles.seeAll}>See all</Text>
                    </TouchableOpacity>
                </View>

                {upcomingTrips.length > 0 ? (
                    upcomingTrips.map((trip) => (
                        <TripCard
                            key={trip.id}
                            trip={trip}
                            onPress={() => openWeather(trip.destination)}
                        />
                    ))
                ) : (
                    <Text style={styles.emptyText}>
                        No upcoming trips yet. Plan one from the My Trips tab.
                    </Text>
                )}

                <Text style={styles.bottomText}>
                    🌿 Enjoy your next adventure with CampMate!
                </Text>
            </View>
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
    welcomeTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#285943",
        marginTop: 10,
    },
    welcomeText: {
        fontSize: 14,
        color: "#555555",
        marginTop: 6,
        marginBottom: 12,
    },
    button: {
        backgroundColor: "#285943",
        padding: 10,
        borderRadius: 5,
        alignSelf: "flex-start",
        marginBottom: 25,
    },
    buttonText: {
        color: "white",
        fontSize: 14,
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
        marginTop: 10,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#24352B",
    },
    seeAll: {
        color: "#285943",
        fontSize: 13,
    },
    emptyText: {
        fontSize: 14,
        color: "#666666",
        marginBottom: 10,
    },
    bottomText: {
        textAlign: "center",
        color: "#68756B",
        fontSize: 13,
        marginTop: 20,
        marginBottom: 15,
    },
});