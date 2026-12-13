import { MaterialIcons } from "@react-native-vector-icons/material-icons";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { fetchDestinations } from "../redux/slices/destinationsSlice";
import { fetchTrips } from "../redux/slices/tripsSlice";
import { fetchPackingItems } from "../redux/slices/packingSlice";

import HomeScreen from "../screens/HomeScreen";
import ExploreScreen from "../screens/ExploreScreen";
import TripFormScreen from "../screens/TripFormScreen";
import WeatherScreen from "../screens/WeatherScreen";
import PackingScreen from "../screens/PackingScreen";
import MyTripsScreen from "../screens/MyTripsScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: "#285943",
        },
        headerTintColor: "#FFFFFF",
        tabBarActiveTintColor: "#285943",
        tabBarInactiveTintColor: "#888888",
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === "Home") { iconName = "home"; }
          if (route.name === "Explore") { iconName = "explore"; }
          if (route.name === "Packing") { iconName = "luggage"; }
          if (route.name === "My Trips") { iconName = "drive-eta"; }
          
          return (<MaterialIcons name={iconName} color={color} size={size} />);
        }
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Packing" component={PackingScreen} />
      <Tab.Screen name="My Trips" component={MyTripsScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const dispatch = useDispatch();

  // Load the Firestore data every screen relies on once, when the app starts.
  useEffect(() => {
    dispatch(fetchDestinations());
    dispatch(fetchTrips());
    dispatch(fetchPackingItems());
  }, [dispatch]);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="Weather"
          component={WeatherScreen}
          options={{
            title: "Weather Details",
            headerStyle: { backgroundColor: "#285943" },
            headerTintColor: "#FFFFFF",
          }}
        />

        {/* One screen for both adding and editing: it's in edit mode when
            it receives a tripId param. */}
        <Stack.Screen
          name="TripForm"
          component={TripFormScreen}
          options={({ route }) => ({
            title: route.params?.tripId ? "Edit Trip" : "Plan a Trip",
            headerStyle: { backgroundColor: "#285943" },
            headerTintColor: "#FFFFFF",
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}