import { View, Text, Image, TouchableOpacity } from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router'
import { useTheme } from '@/share/ThemeContext'

export default function AgentBanner() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <View style={{
        backgroundColor: colors.PRIMARY,
        borderRadius: 24,
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 7,
        marginBottom: 7,
        padding: 13,
        shadowColor: colors.PRIMARY,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 6
    }}>
      <Image source={require('./../../assets/images/catGroup.png')}
      style={{
        width: 178,
        height: 118,
        resizeMode: 'contain',
        marginRight: 10
      }}/>

      <View style={{
        flex: 1,
        justifyContent: 'center',
        paddingLeft: 6
      }}>
        <Text style={{
          color: colors.WHITE,
          fontWeight: '900',
          fontSize: 18,
          lineHeight: 23,
          letterSpacing: -0.3
        }}>
          Create Your Own Agent
        </Text>

        <TouchableOpacity style={{
            backgroundColor: colors.WHITE,
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 20,
            marginTop: 12,
            alignSelf: 'flex-start',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.1,
            shadowRadius: 5,
            elevation: 2
          }}
          
          onPress={() => router.push('/pages/CreateAgent')}>
          <Text style={{
            color: colors.PRIMARY,
            fontWeight: '800',
            textAlign: 'center',
            fontSize: 14
          }}>
            Create Now
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}