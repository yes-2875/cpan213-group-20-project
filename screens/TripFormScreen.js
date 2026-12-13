import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable,
Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from "react-native";

import { CommonActions, usePreventRemove } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";

import DateField from "../components/DateField";
import StatusMessage from "../components/StatusMessage";
import { fetchDestinations } from "../redux/slices/destinationsSlice";
import { fetchTrips, addTrip, updateTrip } from "../redux/slices/tripsSlice";
import { selectDestinations } from "../redux/selectors";
import {
    MAX_TRIP_TITLE_LENGTH,
    getTripFieldErrors,
    hasTripErrors,
    getTripStatus,
    parseDate,
    isValidDateString,
} from "../utils/tripUtils";

const TRIP_FIELDS = ["title", "destinationId", "startDate", "endDate"];
const NO_ERRORS = { title: "", destinationId: "", startDate: "", endDate: "" };

// Add AND edit trips with one screen.
//   route.params.tripId         -> edit mode for that trip (add mode when missing)
//   route.params.sourceRouteKey -> optional key of the My Trips screen; after
//                                  saving, its tab is switched to where the
//                                  trip now belongs ("Upcoming" or "Past")
export default function TripFormScreen({ navigation, route }) {
    const dispatch = useDispatch();
    const tripId = route.params?.tripId;
    const isEditMode = Boolean(tripId);

    const trip = useSelector((state) =>
        tripId ? state.trips.items.find((item) => item.id === tripId) : null
    );
    const tripsStatus = useSelector((state) => state.trips.status);
    const tripsError = useSelector((state) => state.trips.error);

    // In edit mode, wait for the trip before showing the form so the fields
    // start filled in.
    if (isEditMode && !trip) {
        if (tripsStatus === "idle" || tripsStatus === "loading") {
            return (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#285943" />
                    <Text style={styles.centeredText}>Loading trip...</Text>
                </View>
            );
        }

        if (tripsStatus === "failed") {
            return (
                <View style={styles.centered}>
                    <StatusMessage type="error" message={tripsError} onRetry={() => dispatch(fetchTrips())} />
                </View>
            );
        }

        // Loaded, but the trip isn't there (e.g. it was just deleted).
        return (
            <View style={styles.centered}>
                <Text style={styles.centeredTitle}>This trip no longer exists</Text>
                <Text style={styles.centeredText}>It may have been deleted.</Text>
                <Pressable style={styles.saveButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.saveButtonText}>Go back</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <TripForm key={tripId || "new"} navigation={navigation} trip={trip}
        sourceRouteKey={route.params?.sourceRouteKey} />
    );
}

function TripForm({ navigation, trip, sourceRouteKey }) {
    const dispatch = useDispatch();
    const isEditMode = Boolean(trip);

    const destinations = useSelector(selectDestinations);
    const destinationsStatus = useSelector((state) => state.destinations.status);
    const destinationsError = useSelector((state) => state.destinations.error);
    const isSaving = useSelector((state) => state.trips.isSaving);

    // Starting values: the trip's current data, or empty for a new trip.
    const [initialValues] = useState(() => ({
        title: trip?.title || "",
        destinationId: trip?.destinationId || "",
        startDate: trip?.startDate || "",
        endDate: trip?.endDate || "",
    }));
    const [values, setValues] = useState(initialValues);

    // Errors only show after the first save attempt; from then on they update
    // as the user fixes each field.
    const [hasTriedSubmit, setHasTriedSubmit] = useState(false);

    // Set once the trip is saved; the effect below then leaves the screen.
    const [savedTripStatus, setSavedTripStatus] = useState(null);

    const destinationIds = destinations.map((destination) => destination.id);
    const errors = hasTriedSubmit ? getTripFieldErrors(values, destinationIds) : NO_ERRORS;

    const isDirty = TRIP_FIELDS.some((field) => values[field] !== initialValues[field]);

    // Ask before leaving with unsaved changes (back button, swipe or Cancel).
    usePreventRemove(isDirty && !savedTripStatus, ({ data }) => {
        Alert.alert( "Discard changes?",
            "You have unsaved changes. Are you sure you want to leave this screen?",
            [
                { text: "Keep editing", style: "cancel" },
                { text: "Discard", style: "destructive", onPress: () => navigation.dispatch(data.action) },
            ]
        );
    });

    // After saving: switch My Trips to the tab the trip belongs in, then go back.
    useEffect(() => {
        if (!savedTripStatus) {
            return;
        }

        if (sourceRouteKey) {
            navigation.dispatch({
                ...CommonActions.setParams({ tab: savedTripStatus }),
                source: sourceRouteKey,
            });
        }

        navigation.goBack();
    }, [savedTripStatus, sourceRouteKey, navigation]);

    const updateField = (field, value) => {
        setValues((current) => ({ ...current, [field]: value }));
    };

    const handleStartDateChange = (newStartDate) => {
        setValues((current) => {
            // Clear the end date if it would now be before the start date.
            const endIsBeforeStart =
                isValidDateString(current.endDate) &&
                parseDate(current.endDate) < parseDate(newStartDate);

            return {
                ...current,
                startDate: newStartDate,
                endDate: endIsBeforeStart ? "" : current.endDate,
            };
        });
    };

    const handleSave = async () => {
        if (isSaving) {
            return;
        }

        setHasTriedSubmit(true);

        const fieldErrors = getTripFieldErrors(values, destinationIds);
        if (hasTripErrors(fieldErrors)) {
            Alert.alert("Check your trip", "Please fix the highlighted fields.");
            return;
        }

        const tripData = {
            title: values.title.trim(),
            destinationId: values.destinationId,
            startDate: values.startDate,
            endDate: values.endDate,
        };

        try {
            if (isEditMode) {
                // Only send the fields that actually changed.
                const changes = {};
                TRIP_FIELDS.forEach((field) => {
                    if (tripData[field] !== trip[field]) {
                        changes[field] = tripData[field];
                    }
                });

                // Nothing new to save (e.g. only spaces were added to the
                // title): leave the screen without the "discard" prompt.
                if (Object.keys(changes).length === 0) {
                    setSavedTripStatus(getTripStatus(trip));
                    return;
                }

                await dispatch(updateTrip({ id: trip.id, changes })).unwrap();
            } else {
                await dispatch(addTrip(tripData)).unwrap();
            }

            setSavedTripStatus(getTripStatus(tripData));
        } catch (error) {
            Alert.alert(
                isEditMode ? "Couldn't save changes" : "Couldn't add trip",
                typeof error === "string" ? error : "Please try again."
            );
        }
    };

    function renderDestinationOptions() {
        if (destinationsStatus === "idle" || destinationsStatus === "loading") {
            return <StatusMessage type="loading" message="Loading destinations..." />;
        }
        if (destinationsStatus === "failed") {
            return (
                <StatusMessage type="error" message={destinationsError} onRetry={() => dispatch(fetchDestinations())} />
            );
        }
        if (destinations.length === 0) {
            return <StatusMessage type="empty" message="No destinations are available." />;
        }

        return (
            <View style={styles.optionList}>
                {destinations.map((destination) => {
                    const isSelected = values.destinationId === destination.id;

                    return (
                        <Pressable key={destination.id} onPress={() => updateField("destinationId", destination.id)}
                            disabled={isSaving} style={[styles.option, isSelected && styles.optionSelected]}
                            accessibilityRole="radio" accessibilityState={{ selected: isSelected }}>
                            
                            <Text style={[ styles.optionName, isSelected && styles.optionTextSelected ]}>
                                {destination.name}
                            </Text>
                            <Text style={[ styles.optionProvince, isSelected && styles.optionTextSelected ]}>
                                {destination.province}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        );
    }

    return (
        <KeyboardAvoidingView style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}>
                
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <Text style={styles.intro}>
                    {isEditMode ? "Update your trip details below." : "Choose where and when you're going camping."}
                </Text>
                
                {/* Title */}
                <Text style={styles.label}>Trip title</Text>
                <TextInput style={[styles.input, errors.title ? styles.inputError : null]}
                    placeholder="e.g. Weekend in Algonquin" value={values.title}
                    onChangeText={(text) => updateField("title", text)}
                    maxLength={MAX_TRIP_TITLE_LENGTH}
                    editable={!isSaving}
                    returnKeyType="done"
                    accessibilityLabel="Trip title" />
                
                <View style={styles.inputFooter}>
                    <Text style={styles.errorText}>{errors.title}</Text>
                    <Text style={styles.counter}>
                        {values.title.length}/{MAX_TRIP_TITLE_LENGTH}
                    </Text>
                </View>

                {/* Destination */}
                <Text style={styles.label}>Destination</Text>
                {renderDestinationOptions()}
                {errors.destinationId ? (
                    <Text style={[styles.errorText, styles.fieldGap]}>
                        {errors.destinationId}
                    </Text>
                ) : (
                    <View style={styles.fieldGap} />
                )}

                {/* Dates */}
                <DateField label="Start date" value={values.startDate} onChange={handleStartDateChange}
                error={errors.startDate} disabled={isSaving} />
                
                <DateField label="End date" value={values.endDate} onChange={(date) => updateField("endDate", date)}
                minimumDate={values.startDate} defaultDate={values.startDate}
                error={errors.endDate} disabled={isSaving} />

                {/* Actions */}
                <Pressable style={[styles.saveButton, isSaving && styles.buttonDisabled]}
                    onPress={handleSave} disabled={isSaving} accessibilityRole="button">
                    
                    <Text style={styles.saveButtonText}>
                        {isSaving ? "Saving..." : isEditMode ? "Save Changes" : "Add Trip"}
                    </Text>
                </Pressable>

                <Pressable style={styles.cancelButton} onPress={() => navigation.goBack()}
                    disabled={isSaving} accessibilityRole="button">
                        
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F7F2",
    },
    content: {
        padding: 16,
        paddingBottom: 40,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F5F7F2",
        padding: 24,
    },
    centeredTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#24352B",
        marginBottom: 6,
    },
    centeredText: {
        fontSize: 14,
        color: "#666666",
        marginTop: 8,
        textAlign: "center",
    },
    intro: {
        fontSize: 14,
        color: "#666666",
        marginBottom: 18,
    },
    label: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#24352B",
        marginBottom: 6,
    },
    input: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D5DAD2",
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 12,
        fontSize: 15,
        color: "#24352B",
    },
    inputError: {
        borderColor: "#B3261E",
    },
    inputFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 4,
        marginBottom: 12,
    },
    counter: {
        fontSize: 12,
        color: "#777777",
    },
    errorText: {
        flex: 1,
        color: "#B3261E",
        fontSize: 12,
        marginRight: 8,
    },
    fieldGap: {
        marginTop: 4,
        marginBottom: 16,
    },
    optionList: {
        gap: 8,
    },
    option: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D5DAD2",
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    optionSelected: {
        backgroundColor: "#285943",
        borderColor: "#285943",
    },
    optionName: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#24352B",
    },
    optionProvince: {
        fontSize: 13,
        color: "#666666",
        marginTop: 2,
    },
    optionTextSelected: {
        color: "#FFFFFF",
    },
    saveButton: {
        backgroundColor: "#285943",
        paddingVertical: 14,
        paddingHorizontal: 28,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 8,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold",
    },
    cancelButton: {
        paddingVertical: 12,
        alignItems: "center",
        marginTop: 6,
    },
    cancelButtonText: {
        color: "#285943",
        fontSize: 15,
        fontWeight: "bold",
    },
});
