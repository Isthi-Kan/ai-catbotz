import { View, Text, Image } from 'react-native'
import React from 'react'
import { Agent } from './AgentCard';
import { useTheme } from '@/share/ThemeContext';

type Props = {
    agent: Agent;
}

function NonFeaturedAgentCard({ agent }: Props) {
    const { colors } = useTheme();

    return (
        <View style={{
            backgroundColor: colors.SURFACE,
            borderRadius: 20,
            flex: 1,
            minHeight: 178,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.BORDER,
            shadowColor: colors.PRIMARY,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.05,
            shadowRadius: 10,
            elevation: 2,
        }}>
            <View style={{
                backgroundColor: colors.CARD_ALT,
                justifyContent: 'center',
                alignItems: 'center',
                height: 105,
                borderBottomWidth: 1,
                borderBottomColor: colors.BORDER
            }}>
                {/* @ts-ignore */}
                <Image source={agent.image} style={{ width: 113, height: 113, resizeMode: 'contain' }} />
            </View>

            <View style={{
                padding: 12,
                flex: 1,
                justifyContent: 'flex-start'
            }}>
                <Text
                    numberOfLines={1}
                    style={{
                        fontSize: 15,
                        fontWeight: '800',
                        color: colors.TEXT,
                        letterSpacing: -0.2
                    }}>{agent.name}</Text>
                <Text
                    numberOfLines={2}
                    style={{
                        color: colors.TEXT_SECONDARY,
                        marginTop: 4,
                        fontSize: 11,
                        lineHeight: 15
                    }}>{agent.desc}</Text>
            </View>
        </View>
    )
}

export default NonFeaturedAgentCard;