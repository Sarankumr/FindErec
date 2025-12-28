import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import Icon from "react-native-vector-icons/MaterialIcons";
import NotificationHeader from "./components/NotificationHeader";
import { RouteProp, useRoute } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/RootStack";

const getMessagePreview = (html = '', maxLength = 100) => {
  const text = html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
};

type NotificationDetailRouteProp = RouteProp<RootStackParamList, "NotificationDetail">;


const NotificationDetail: React.FC = () => {
  const route = useRoute<NotificationDetailRouteProp>();
  const { title, message, time } = route.params || {};
  
  function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) {
    return `${seconds} seconds ago`;
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
  const weeks = Math.floor(days / 7);
  return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
}
 return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <NotificationHeader title="Notification Details" showDoneAllIcon={false} navigateToNotificationsOnBack={true} />
      <ScrollView style={styles.scroll}>
        <View style={styles.content}>
          <View style={styles.row}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.time}>{getTimeAgo(time)}</Text>
          </View>
         <Text style={styles.desc}>{getMessagePreview(message, 1000)}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default NotificationDetail;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF5F5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
    backgroundColor: "#FFF",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 12,
    color: "#000",
  },
  scroll: { padding: 16 },
  content: {
    padding: 16,
    backgroundColor: "#FFF",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
  },
  time: {
    fontSize: 12,
    color: "#888",
  },
  desc: {
    fontSize: 14,
    lineHeight: 22,
    color: "#444",
    marginBottom: 20,
    textAlign: "justify",
    letterSpacing: 0.2,
  },

  fileBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FDEEEE",
    borderRadius: 8,
    padding: 14,
  },
  fileText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "500",
    color: "#000",
  },
});
