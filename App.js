import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { AppProvider } from './context/AppContext';
import HomeScreen from './screens/HomeScreen';
import ServicesScreen from './screens/ServicesScreen';
import BookingScreen from './screens/BookingScreen';
import AdminScreen from './screens/AdminScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: '#FF1493',
            tabBarInactiveTintColor: '#999',
            headerStyle: { backgroundColor: '#FF1493' },
            headerTintColor: '#fff',
          }}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: "Lily's Beauty Hub",
              tabBarIcon: () => <Text>🏠</Text>
            }}
          />
          <Tab.Screen
            name="Services"
            component={ServicesScreen}
            options={{
              title: "Services",
              tabBarIcon: () => <Text>💇🏾</Text>
            }}
          />
          <Tab.Screen
            name="Booking"
            component={BookingScreen}
            options={{
              title: "Book Now",
              tabBarIcon: () => <Text>📅</Text>
            }}
          />
          <Tab.Screen
            name="Admin"
            component={AdminScreen}
            options={{
              title: "Admin",
              tabBarIcon: () => <Text>👑</Text>
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}
