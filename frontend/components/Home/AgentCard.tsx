import { View, Text, Image } from 'react-native'
import React from 'react'
import { useTheme } from '@/share/ThemeContext';

type Props = {
    agent: Agent;
}

export type Agent = {
    id: number;
    name: string;
    desc: string;
    image: string;
    initialText: string;
    prompt: string;
    type: string;
    featured?: boolean;
}

export default function AgentCard({ agent }: Props) {
    const { colors } = useTheme();

    return (
        <View style={{
            backgroundColor: colors.SURFACE,
            borderRadius: 20,
            minHeight: 183,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.BORDER,
            shadowColor: colors.PRIMARY,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.08,
            shadowRadius: 16,
            elevation: 3,
            position: 'relative'
        }}>
            <View style={{
                padding: 16,
                paddingRight: 10,
                zIndex: 10
            }}>
                <Text
                    numberOfLines={2}
                    style={{ 
                        fontSize: 18, 
                        fontWeight: '700', 
                        color: colors.TEXT,
                        letterSpacing: -0.2
                    }}>{agent.name}</Text>
                <Text
                    numberOfLines={3}
                    style={{ 
                        color: colors.TEXT_SECONDARY, 
                        marginTop: 6,
                        fontSize: 12,
                        lineHeight: 17,
                        maxWidth: '85%'
                    }}>{agent.desc}</Text>
            </View>

            <View style={{
                position: 'absolute',
                right: -15,
                bottom: -15,
                width: 130,
                height: 130,
                borderRadius: 65,
                backgroundColor: colors.CARD_ALT,
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                {/* @ts-ignore */}
                <Image source={agent.image} style={{ width: 105, height: 105, resizeMode: 'contain' }} />
            </View>
        </View>
    )
}