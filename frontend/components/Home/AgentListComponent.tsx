import { View, FlatList, TouchableOpacity } from 'react-native'
import React from 'react'
import AgentCard from './AgentCard'
import { Agents } from '@/share/AgentList'
import NonFeaturedAgentCard from './NonFeaturedAgentCard';
import { useRouter } from 'expo-router';

export default function AgentListComponent({ isFeatured }: any) {
  const filteredAgents = Agents.filter(item => item.featured === isFeatured);

  const router = useRouter();

  return (
    <View style={{
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -5
    }}>
      {filteredAgents.map((item, index) => (
        <TouchableOpacity
          key={item.id}
          style={{
            width: '50%',
            padding: 5
          }}
          onPress={() => router.push({
            pathname: '/chat',
            params: {
              agentName: item.name,
              initialText: item.initialText,
              agentPrompt: item.prompt,
              agentId: item.id,
              agentType: item.type
            }
          })}
        >
          {item.featured ?
            <AgentCard agent={item} key={index} /> :
            <NonFeaturedAgentCard agent={item} key={index} />}
        </TouchableOpacity>
      ))}
    </View>
  )
}