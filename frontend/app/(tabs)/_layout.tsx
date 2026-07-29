import React from 'react'
import { Tabs } from 'expo-router'
import { HomeIcon, ListTodo, Compass, User, Package2 } from 'lucide-react-native'
import { useTheme } from '@/share/ThemeContext'

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <Tabs screenOptions={{
        tabBarActiveTintColor: colors.PRIMARY,
        tabBarInactiveTintColor: colors.TEXT_SECONDARY,
        tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '700',
            marginBottom: 2
        },
        tabBarStyle: {
            position: 'absolute',
            bottom: 16,
            left: 16,
            right: 16,
            backgroundColor: colors.SURFACE,
            borderRadius: 20,
            height: 77,
            paddingBottom: 8,
            paddingTop: 8,
            borderTopWidth: 0,
            borderWidth: 1,
            borderColor: colors.BORDER,
            shadowColor: colors.PRIMARY,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.12,
            shadowRadius: 12,
            elevation: 8,
            marginRight: 10,
            marginLeft: 10
        }
    }}>
        <Tabs.Screen name="Home" options={{ 
            tabBarIcon: ({color,size})=><HomeIcon size={size} color={color} />
        }} />
        <Tabs.Screen name="Todos" options={{ 
            tabBarIcon: ({color,size})=><ListTodo size={size} color={color} />
        }} />
        <Tabs.Screen name="Explore" options={{ 
            tabBarIcon: ({color,size})=><Compass size={size} color={color} />
        }} />
        <Tabs.Screen name="History" options={{ 
            tabBarIcon: ({color,size})=><Package2 size={size} color={color} />
        }} />
        <Tabs.Screen name="Profile" options={{ 
            tabBarIcon: ({color,size})=><User size={size} color={color} />
        }} />
    </Tabs>
  )
}