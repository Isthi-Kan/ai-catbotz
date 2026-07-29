import Colors from "@/share/Colors";
import { useRouter } from 'expo-router';
import * as React from 'react';
import { Dimensions, Image, Platform, Text, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { getSecureItem } from "../share/auth";

export default function Index() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    const checkAuth = async () => {
      try {
        const token = await getSecureItem('token');
        if (active) {
          if (token) {
            router.replace('/(tabs)/Home');
            return;
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (active) setLoading(false);
      }
    };
    checkAuth();
    return () => {
      active = false;
    };
  }, []);

  const onLoginPress = () => {
    router.push('/pages/Login');
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.BACKGROUND }}>
        <ActivityIndicator size="large" color={Colors.PRIMARY} />
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        padding: 20,
        paddingTop: Platform.OS == "android" ? 30 : 40,
        justifyContent: "center",
        backgroundColor: Colors.BACKGROUND,
      }}
    >
      <Image source={require('./../assets/images/login3.png')}
        style={{
          width: Dimensions.get('screen').width * 1.02,
          height: 310,
          resizeMode: 'contain',
        }} />
      <View>
        <Text style={{
          fontSize: 28,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 10,
          color: Colors.GRADIENT_PRIMARY[1]
        }}>Welcome to AI CatBotz</Text>

        <Text style={{
          fontSize: 16,
          textAlign: 'center',
          color: Colors.TEXT_SECONDARY,
          lineHeight: 22,
        }}>CatBotz

          Your Ultimate AI Personal Assistant

          Smarter conversations.
        </Text>
      </View>

      <TouchableOpacity style={{
        width: '100%',
        padding: 15,
        backgroundColor: Colors.GRADIENT_PRIMARY[1],
        borderRadius: 12,
        marginTop: 30,
        shadowColor: Colors.SHADOW,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 14,
        elevation: 3,
      }} onPress={onLoginPress}>
        <Text style={{
          fontSize: 18,
          fontWeight: 'bold',
          textAlign: 'center',
          color: Colors.WHITE,
        }}>
          Get Started
        </Text>
      </TouchableOpacity>
    </View>
  );
}
