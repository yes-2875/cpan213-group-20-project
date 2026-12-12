import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    Alert,
    RefreshControl,
} from "react-native";

import Header from "../components/Header";
import TripCard from "../components/TripCard";
import StatusMessage from "../components/StatusMessage";
import { fetchDestinations } from "../redux/slices/destinationsSlice";
import { fetchTrips, deleteTrip } from "../redux/slices/tripsSlice";
import { selectTripsWithDestinations } from "../redux/selectors";
import { getWeatherParams } from "../utils/destinationUtils";

export default function MyTripsScreen({ navigation }) {
    const dispatch = useDispatch();
    const [selectedTab, setSelectedTab] = useState("Upcoming");
    const [isRefreshing, setIsRefreshing] = useState(false);

    const trips = useSelector(selectTripsWithDestinations);
    const tripsStatus = useSelector((state) => state.trips.status);
    const tripsError = useSelector((state) => state.trips.error);
    const pendingIds = useSelector((state) => state.trips.pendingIds);
    const destinationsStatus = useSelector((state) => state.destinations.status);
    const destinationsError = useSelector((state) => state.destinations.error);

    const isLoading = [tripsStatus, destinationsStatus].some(
        (status) => status === "idle" || status === "loading"
    );
    const loadError =
        tripsStatus === "failed" || destinationsStatus === "failed"
            ? tripsError || destinationsError
            : null;

    const filteredTrips = trips.filter((trip) => trip.status === selectedTab);

    // Reload trips (and destinations, if they failed) from Firestore.
    const reloadTrips = () => {
        if (destinationsStatus === "failed") {
            dispatch(fetchDestinations());
        }
        return dispatch(fetchTrips());
    };

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await reloadTrips();
        setIsRefreshing(false);
    };

    const handleDeleteTrip = (trip) => {
        Alert.alert(
            "Delete trip?",
            `"${trip.title}" will be removed permanently.`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await dispatch(deleteTrip(trip.id)).unwrap();
                        } catch (error) {
                            Alert.alert(
                                "Couldn't delete trip",
                                typeof error === "string" ? error : "Please try again."
                            );
                        }
                    },
                },
            ]
        );
    };

    const handleAddTrip = () => {
        Alert.alert(
            "Plan a Trip",
            "The trip creation feature will be added soon!"
        );
    };

    function renderTrips() {
        if (isLoading && !isRefreshing) {
            return <StatusMessage type="loading" message="Loading your trips..." />;
        }
        if (loadError) {
            return <StatusMessage type="error" message={loadError} onRetry={reloadTrips} />;
        }
        if (filteredTrips.length === 0) {
            return (
                <StatusMessage type="empty" message={
                    selectedTab === "Upcoming"
                        ? "No upcoming trips. Your next camping adventure will appear here."
                        : "No past trips yet."
                } />
            );
        }

        return filteredTrips.map((trip) => (
            <TripCard
                key={trip.id}
                trip={trip}
                isPending={pendingIds.includes(trip.id)}
                onDelete={() => handleDeleteTrip(trip)}
                onPress={
                    trip.status === "Upcoming" ?
                    () => navigation.navigate( "Weather", getWeatherParams(trip.destination))
                    : undefined
                }
            />
        ));
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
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
                {filteredTrips.length} {filteredTrips.length === 1 ? "trip" : "trips"}
            </Text>

            {renderTrips()}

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