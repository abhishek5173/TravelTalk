import axios from "axios";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

type Ticket = {
  phone: string;
  title: string;
  description: string;
  created_at: string;
  status: string;
};

export default function HomeScreen() {
  const baseURL = process.env.EXPO_PUBLIC_baseURL;
  const OPEN_TICKETS = `${baseURL}/tourist-chatbot/get-escalated-chats`;

  const [tickets, settickets] = useState<Ticket[]>([]);
  const [loading, setloading] = useState(false);

  const fetchtickets = async () => {
    try {
      setloading(true);
      const response = await axios.get(OPEN_TICKETS);
      console.log(response.data);
      settickets(response.data.response); // ✅ API returns array
      setloading(false);
    } catch (error) {
      console.error("Some Error Occured", error);
      setloading(false);
    }
  };

  useEffect(() => {
    fetchtickets();
  }, []);

  const router = useRouter();

  return (
    <SafeAreaView>
      <View className="flex-1 p-6">
        <Text className="text-5xl font-bold">Travel Guide Dashboard</Text>

        <View className="w-full border border-t-1 mt-2 border-gray-800" />

        <Text className="mt-2 mb-6 text-2xl">Live Tickets</Text>
        <ScrollView>
          {loading ? (
            <ActivityIndicator />
          ) : tickets.length === 0 ? (
            <View className="items-center mt-10">
              <Text className="text-gray-400 text-lg">
                No tickets available ✅ Great work!
              </Text>
            </View>
          ) : (
            tickets?.map((item, index) => {
              return (
                <TouchableOpacity
                  onPress={() => {
                    router.push({
                      pathname: "/tickets",
                      params: { data: JSON.stringify(item) },
                    });
                  }}
                >
                  <View key={index}>
                    <View
                      className={`w-full ${item.status === "live" ? "border-green-500" : "border-yellow-700"} mt-2 p-4 h-32 border rounded-xl`}
                    >
                      <View className="flex-row justify-between">
                        <Text className="text-md font-semibold">
                          {item.title}
                        </Text>
                        <Text
                          className={`${item.status === "live" ? "bg-green-400" : "bg-yellow-700"} p-1 rounded-xl pr-4 text-white`}
                        >
                          🔻
                          {item.status.charAt(0).toUpperCase() +
                            item.status.slice(1)}
                        </Text>
                      </View>
                      <Text>{item.created_at}</Text>
                      <Text className="mt-4 truncate">{item.description}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>

        <Toast />
      </View>
    </SafeAreaView>
  );
}
