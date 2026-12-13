import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";

import Header from "../components/Header";
import LocationCard from "../components/LocationCard";
import TripCard from "../components/TripCard";
import StatusMessage from "../components/StatusMessage";

import { fetchDestinations } from "../redux/slices/destinationsSlice";
import { fetchTrips } from "../redux/slices/tripsSlice";
import { selectFeaturedDestinations, selectUpcomingTrips } from "../redux/selectors";
import { getWeatherParams } from "../utils/destinationUtils";

const UPCOMING_TRIPS_SHOWN = 2;

export default function HomeScreen({ navigation }) {
    const dispatch = useDispatch();

    const featuredDestinations = useSelector(selectFeaturedDestinations);
    const upcomingTrips = useSelector(selectUpcomingTrips);
    const destinationsStatus = useSelector((state) => state.destinations.status);
    const destinationsError = useSelector((state) => state.destinations.error);
    const tripsStatus = useSelector((state) => state.trips.status);
    const tripsError = useSelector((state) => state.trips.error);
    const pendingTripIds = useSelector((state) => state.trips.pendingIds);

    // Only trips whose destination still exists can open the weather screen.
    const tripsToShow = upcomingTrips
        .filter((trip) => trip.destination)
        .slice(0, UPCOMING_TRIPS_SHOWN);

    const openWeather = (destination) => {
        navigation.navigate("Weather", getWeatherParams(destination));
    };

    // Trips need destinations to show their location, so retry both.
    const retryTrips = () => {
        if (destinationsStatus === "failed") {
            dispatch(fetchDestinations());
        }
        dispatch(fetchTrips());
    };

    const isLoading = (status) => status === "idle" || status === "loading";

    function renderFeaturedDestinations() {
        if (isLoading(destinationsStatus)) {
            return <StatusMessage type="loading" message="Loading destinations..." />;
        }
        if (destinationsStatus === "failed") {
            return (
                <StatusMessage type="error" message={destinationsError} onRetry={() => dispatch(fetchDestinations())} />
            );
        }
        if (featuredDestinations.length === 0) {
            return <StatusMessage type="empty" message="No featured destinations right now." />;
        }

        return (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {featuredDestinations.map((destination) => (
                    <LocationCard key={destination.id} destination={destination}
                    onPress={() => openWeather(destination)} />
                ))}
            </ScrollView>
        );
    }

    function renderUpcomingTrips() {
        if (isLoading(tripsStatus) || isLoading(destinationsStatus)) {
            return <StatusMessage type="loading" message="Loading your trips..." />;
        }
        if (tripsStatus === "failed" || destinationsStatus === "failed") {
            return (
                <StatusMessage type="error" message={tripsError || destinationsError} onRetry={retryTrips} />
            );
        }
        if (tripsToShow.length === 0) {
            return (
                <StatusMessage type="empty" message="No upcoming trips yet. Plan one from the My Trips tab." />
            );
        }

        return tripsToShow.map((trip) => (
            <TripCard key={trip.id} trip={trip}
                isPending={pendingTripIds.includes(trip.id)}
                onViewWeather={() => openWeather(trip.destination)}
                onEdit={() => navigation.navigate("TripForm", { tripId: trip.id })} />
        ));
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Header title="Welcome to CampMate!" subtitle="Plan your next camping adventure." />

                <Text style={styles.welcomeTitle}>Explore Nature</Text>
                <Text style={styles.welcomeText}>
                    Find camping locations and prepare for your next trip.
                </Text>

                <TouchableOpacity activeOpacity={0.6}
                    onPress={() => navigation.navigate("Explore")}
                    style={styles.button}>
                    
                    <Text style={styles.buttonText}>Explore Locations</Text>
                </TouchableOpacity>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Featured Locations</Text>
                    <TouchableOpacity onPress={() => navigation.navigate("Explore")}>
                        <Text style={styles.seeAll}>See all</Text>
                    </TouchableOpacity>
                </View>

                {renderFeaturedDestinations()}

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Upcoming Trips</Text>
                    <TouchableOpacity onPress={() => navigation.navigate("My Trips")}>
                        <Text style={styles.seeAll}>See all</Text>
                    </TouchableOpacity>
                </View>

                {renderUpcomingTrips()}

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
    bottomText: {
        textAlign: "center",
        color: "#68756B",
        fontSize: 13,
        marginTop: 20,
        marginBottom: 15,
    },
});