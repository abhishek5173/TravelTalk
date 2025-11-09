import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Chat = {
  type: string;
  text: string;
  timestamp: string;
};

const ticketspage = () => {
  const baseURL = process.env.EXPO_PUBLIC_baseURL;
  const GET_MESSAGE = `${baseURL}/tourist-chatbot/get-user-message`;
  const SEND_MESSAGE = `${baseURL}/tourist-chatbot/send-message`;
  const RESOLVE = `${baseURL}/tourist-chatbot/delete-escalated_chat`;

  const scrollRef = React.useRef<ScrollView>(null);

  const router = useRouter();

  const { data } = useLocalSearchParams();
  const ticket = JSON.parse(data as string);

  const [messages, setMessages] = useState<Chat[]>([]);

  const [response, setresponse] = useState("");
  const [resploading, setresploading] = useState(false);
  const [resolveloading, setresolveloading] = useState(false);

  const sendmessage = async () => {
    const payload = {
      user_phone: `${ticket.phone}`,
      message: response,
    };
    try {
      setresploading(true)
      const response = await axios.post(SEND_MESSAGE, payload);
      setresponse("");
      console.log(response.data);
      fetchmessage();
      setresploading(false)
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 200);
    } catch (error) {
      console.error("Something Went Wrong", error);
      setresploading(false)
    }
  };

  const fetchmessage = async () => {
    const payload = {
      phone: `${ticket.phone}`,
      language: "english",
    };

    try {
      const response = await axios.post(GET_MESSAGE, payload);
      console.log(response.data);
      setMessages(response.data.response);
    } catch (error) {
      console.error("Something Went Wrong", error);
    }
  };

  const resolve = async () => {
    const payload = {
        phone: `${ticket.phone}`
    }
    try {
       setresolveloading(true)
       const response = await axios.delete(RESOLVE, {data: payload})
       console.log(response.data) 
       setresolveloading(false)
       router.replace("/")
    } catch (error) {
        console.error("Something Went Wrong", error)
        setresolveloading(false)
    }
  }

  useEffect(() => {
    let isMounted = true;

    const poll = async () => {
      await fetchmessage();
      if (isMounted) {
        setTimeout(poll, 3000); // ✅ waits for previous call
      }
    };

    poll();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <SafeAreaView>
      <ScrollView className="flex-1 p-2">
        <View className="border p-3 border-gray-700 rounded-xl mt-2 h-16">
          <View className="flex-row justify-between">
            <Text className="text-md font-bold">Ticket Info</Text>
            <Text
              className={`${ticket.status === "live" ? "bg-green-400" : "bg-yellow-700"} pr-2 p-1 text-white rounded-xl`}
            >
              🔻{ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
            </Text>
          </View>
          <Text className="font-semibold">
            Created : {ticket.created_at.replace(" ", " At ")}
          </Text>
        </View>
        <View className="flex-1 p-3 mt-3 border border-gray-700 rounded-xl">
          <Text className="text-2xl">{ticket.title}</Text>
          <Text className="font-semibold mt-2">
            Created : {ticket.created_at.replace(" ", " At ")}
          </Text>
          <View className="bg-gray-200 p-3 text-sm mt-2 rounded-xl">
            {ticket.description}
          </View>
          <Text className="mt-2 p-1 font-bold text-md">Chat History</Text>
          <View className="bg-gray-200 p-3 mt-2 rounded-xl">
            <ScrollView
              ref={scrollRef}
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}
              className="h-80 mb-6 px-2"
              onContentSizeChange={() =>
                scrollRef.current?.scrollToEnd({ animated: true })
              }
            >
              {messages?.map((msg, index) => (
                <View
                  key={index}
                  className={`my-2 flex-row ${
                    msg.type === "user" ? "justify-start" : "justify-end"
                  }`}
                >
                  <View
                    className={`max-w-[90%] p-2 rounded-xl ${
                      msg.type === "user"
                        ? "bg-blue-500"
                        : msg.type === "ai_guide"
                          ? "bg-gray-700"
                          : "bg-green-700"
                    }`}
                  >
                    <Text className="text-white">{msg.text}</Text>
                    <Text className="text-gray-300 text-sm mt-1">
                      {msg.timestamp}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>

            <View className="bg-gray-300 p-4 rounded-xl h-32">
              <TextInput
                multiline
                value={response}  
                textAlignVertical="top"
                className="h-full p-2"
                placeholder="Type your response here..."
                onChangeText={(text) => setresponse(text)}
              ></TextInput>
            </View>
            <View className="flex-row flex-wrap mt-2 gap-2">
              <TouchableOpacity
              disabled={resolveloading}
              onPress={()=>{
                resolve()
              }}
              className="w-[48%] items-center p-2 border border-gray-500 rounded-xl">
                <Text>{resolveloading ? "Resolving..." : "Resolve" }</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={!response || resploading}
                className={`p-3 rounded-lg ${
                  response ? "bg-yellow-600" : "bg-gray-400"
                } w-[48%] items-center rounded-xl  p-2`}
                onPress={() => {
                  sendmessage();
                }}
              >
                <Text className="text-white font-bold">{resploading ? "Sending..": "Send"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ticketspage;
