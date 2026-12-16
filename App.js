import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import HistoryScreen from './src/screens/HistoryScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#14263D" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#14263D' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: '#F3F6F4' },
        }}
      >
        <Stack.Screen
          name="Inicio"
          component={HomeScreen}
          options={{ title: 'Município em Foco' }}
        />
        <Stack.Screen
          name="Historico"
          component={HistoryScreen}
          options={{ title: 'Locais salvos' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
