import { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    ScrollView,
    Pressable,
    ActivityIndicator,
} from "react-native";
import {
    fetchCurrentWeatherForLocations,
    describeWeatherCode,
} from "../services/weatherApi";
import { useDispatch, useSelector } from "react-redux";

import StatusMessage from "../components/StatusMessage";
import { fetchDestinations } from "../redux/slices/destinationsSlice";
import { selectDestinations } from "../redux/selectors";
import { getWeatherParams } from "../utils/destinationUtils";

export default function ExploreScreen({ navigation }) {
    const dispatch = useDispatch();
    const destinations = useSelector(selectDestinations);
    const destinationsStatus = useSelector((state) => state.destinations.status);
    const destinationsError = useSelector((state) => state.destinations.error);

    const [search, setSearch] = useState("");
    const [currentWeather, setCurrentWeather] = useState({});
    const [isWeatherLoading, setIsWeatherLoading] = useState(true);
    const [weatherError, setWeatherError] = useState("");

    // Changing this number re-runs the weather effect (used by "Retry").
    const [weatherRequestId, setWeatherRequestId] = useState(0);

    // Fetch the current temperature for every destination in one request,
    // once the destinations have arrived from Firestore.
    useEffect(() => {
        if (destinations.length === 0) {
            return undefined;
        }

        let isActive = true;

        fetchCurrentWeatherForLocations(destinations)
            .then((weatherById) => {
                if (isActive) {
                    setCurrentWeather(weatherById);
                    setWeatherError("");
                }
            })
            .catch((error) => {
                if (isActive) {
                    setWeatherError(error.message);
                }
            })
            .finally(() => {
                if (isActive) {
                    setIsWeatherLoading(false);
                }
            });

        return () => {
            isActive = false;
        };
    }, [destinations, weatherRequestId]);

    const retryWeather = () => {
        setIsWeatherLoading(true);
        setWeatherError("");
        setWeatherRequestId((id) => id + 1);
    };

    function renderWeatherBadge(destinationId) {
        if (isWeatherLoading) {
            return <ActivityIndicator size="small" color="#285943" />;
        }

        const weather = currentWeather[destinationId];

        if (!weather) {
            return <Text style={styles.weatherUnavailable}>--</Text>;
        }

        const condition = describeWeatherCode(weather.weatherCode, weather.isDay);

        return (
            <View style={styles.weatherBadge}>
                <Text style={styles.weatherIcon}>{condition.icon}</Text>
                <Text style={styles.weatherTemp}>
                    {Math.round(weather.temperature)}°C
                </Text>
            </View>
        );
    }

    const searchText = search.trim().toLowerCase();
    const filteredDestinations = destinations.filter((destination) =>
        (destination.name || "").toLowerCase().includes(searchText) ||
        (destination.province || "").toLowerCase().includes(searchText)
    );

    const isDestinationsLoading =
        destinationsStatus === "idle" || destinationsStatus === "loading";

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.heading}>Explore Locations</Text>

                <Text style={styles.subtitle}>
                    Find a place for your next camping trip.
                </Text>

                <TextInput
                    style={styles.searchInput}
                    placeholder="Search by name or province..."
                    value={search}
                    onChangeText={setSearch}
                />

                <Text style={styles.sectionTitle}>
                    Popular Destinations ({filteredDestinations.length})
                </Text>

                {isDestinationsLoading ? (
                    <StatusMessage type="loading" message="Loading destinations..." />
                ) : destinationsStatus === "failed" ? (
                    <StatusMessage
                        type="error"
                        message={destinationsError}
                        onRetry={() => dispatch(fetchDestinations())}
                    />
                ) : (
                    <>
                        {weatherError ? (
                            <View style={styles.weatherErrorBox}>
                                <Text style={styles.weatherErrorText}>
                                    {`Current temperatures couldn't be loaded. ${weatherError}`}
                                </Text>
                                <Pressable onPress={retryWeather}>
                                    <Text style={styles.retryText}>Retry</Text>
                                </Pressable>
                            </View>
                        ) : null}

                        {filteredDestinations.length > 0 ? (
                            filteredDestinations.map((destination) => (
                                <Pressable
                                    key={destination.id}
                                    style={styles.destination}
                                    onPress={() =>
                                        navigation.navigate(
                                            "Weather",
                                            getWeatherParams(destination)
                                        )
                                    }
                                >
                                    <View style={styles.destinationInfo}>
                                        <View style={styles.nameRow}>
                                            <Text style={styles.destinationName}>
                                                {destination.name}
                                            </Text>
                                            {renderWeatherBadge(destination.id)}
                                        </View>

                                        <Text style={styles.province}>
                                            {destination.province}
                                        </Text>

                                        <Text style={styles.description}>
                                            {destination.description}
                                        </Text>

                                        <Text style={styles.viewDetails}>
                                            View weather →
                                        </Text>
                                    </View>
                                </Pressable>
                            ))
                        ) : (
                            <Text style={styles.emptyText}>
                                {destinations.length === 0
                                    ? "No destinations are available right now."
                                    : "No destinations found. Try another search."}
                            </Text>
                        )}
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F7F2",
    },
    content: {
        padding: 16,
        paddingBottom: 25,
    },
    heading: {
        fontSize: 23,
        fontWeight: "bold",
        color: "#285943",
    },
    subtitle: {
        fontSize: 14,
        color: "#666666",
        marginTop: 6,
        marginBottom: 20,
    },
    searchInput: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CCCCCC",
        borderRadius: 5,
        padding: 12,
        fontSize: 14,
        marginBottom: 25,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#24352B",
        marginBottom: 10,
    },
    destination: {
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#D5DAD2",
    },
    destinationInfo: {
        flex: 1,
    },
    nameRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    destinationName: {
        flex: 1,
        marginRight: 10,
        fontSize: 16,
        fontWeight: "bold",
        color: "#285943",
    },
    province: {
        fontSize: 13,
        color: "#666666",
        marginTop: 4,
    },
    description: {
        fontSize: 13,
        color: "#444444",
        marginTop: 6,
    },
    viewDetails: {
        fontSize: 13,
        color: "#285943",
        marginTop: 8,
    },
    weatherBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#E6EDDF",
        borderRadius: 12,
        paddingVertical: 4,
        paddingHorizontal: 10,
    },
    weatherIcon: {
        fontSize: 15,
        marginRight: 4,
    },
    weatherTemp: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#24352B",
    },
    weatherUnavailable: {
        fontSize: 14,
        color: "#888888",
    },
    weatherErrorBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FBEAEA",
        borderRadius: 8,
        padding: 12,
        marginBottom: 6,
    },
    weatherErrorText: {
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
        marginTop: 15,
    },
});