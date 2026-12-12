import { useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { DateTimePicker } from "@expo/ui/community/datetime-picker";

import { formatDisplayDate, parseDate, toDateString, isValidDateString } from "../utils/tripUtils";

// A labelled date input. Shows the chosen date on a button; tapping it opens
// the native date picker.
//   value       -> "YYYY-MM-DD" string, or "" when no date is chosen
//   onChange    -> called with the new "YYYY-MM-DD" string
//   minimumDate -> optional "YYYY-MM-DD"; earlier days can't be picked
//   defaultDate -> optional "YYYY-MM-DD" the picker opens on when value is empty
//   error       -> optional message shown under the field
//
// The picker is only mounted while it is open: on Android it is a dialog that
// opens as soon as it mounts, and on iOS it appears as a calendar under the
// button. Either way it closes again once a date is picked.
export default function DateField({ label, value, onChange, minimumDate, defaultDate, error, disabled = false }) {
    const [isPickerOpen, setIsPickerOpen] = useState(false);

    // The picker always needs a Date, so fall back to the default date or today.
    let pickerDate = new Date();
    if (isValidDateString(value)) {
        pickerDate = parseDate(value);
    } else if (isValidDateString(defaultDate)) {
        pickerDate = parseDate(defaultDate);
    }

    const minDate = isValidDateString(minimumDate) ? parseDate(minimumDate) : undefined;

    const handleValueChange = (_event, selectedDate) => {
        setIsPickerOpen(false);
        if (selectedDate) {
            onChange(toDateString(selectedDate));
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>

            <Pressable style={[ styles.button, error ? styles.buttonError : null, disabled && styles.buttonDisabled ]}
                onPress={() => setIsPickerOpen((open) => !open)}
                disabled={disabled} accessibilityRole="button"
                accessibilityLabel={`${label}: ${formatDisplayDate(value, "not selected")}`}
                accessibilityHint="Opens the date picker">
                
                <Text style={[styles.buttonText, !value && styles.placeholderText]}>
                    {formatDisplayDate(value)}
                </Text>
                <Text style={styles.icon}>📅</Text>
            </Pressable>

            {isPickerOpen ? (
                <DateTimePicker value={pickerDate} mode="date" presentation="dialog"
                    display={Platform.OS === "ios" ? "inline" : "default"}
                    minimumDate={minDate} accentColor="#285943"
                    onValueChange={handleValueChange}
                    onDismiss={() => setIsPickerOpen(false)}
                    style={Platform.OS === "ios" ? styles.iosPicker : undefined} />
            ) : null}

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#24352B",
        marginBottom: 6,
    },
    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D5DAD2",
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 12,
    },
    buttonError: {
        borderColor: "#B3261E",
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        fontSize: 15,
        color: "#24352B",
    },
    placeholderText: {
        color: "#888888",
    },
    icon: {
        fontSize: 16,
    },
    iosPicker: {
        marginTop: 8,
    },
    errorText: {
        color: "#B3261E",
        fontSize: 12,
        marginTop: 4,
    },
});
