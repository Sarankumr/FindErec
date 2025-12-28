import React, { useState } from "react";
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import NotificationHeader from "./components/NotificationHeader";
import NotificationCard from "./components/NotificationCard";
import { RootStackParamList } from "../../navigation/RootStack";
import { useGetNotificationQuery, useNotificationReadUnReadMutation } from "./NotificationApi";
import { Icon } from "react-native-elements";
import { fontWithMin } from "../../components/table/custom-table";
import { colors } from "../../themes/theme";
import GradientBackground from "../../components/GradientBackground";
import LoaderComponent from "../../components/LoaderComponent";
import PageBackgroundProvider from "../../components/page-provider/page-background-provider";

type NotificationsNavProp = NavigationProp<RootStackParamList, "Notifications">;

const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NotificationsNavProp>();
  const [allRead, setAllRead] = useState(false);
  const [markRead] = useNotificationReadUnReadMutation();  // mutation hook
  const [loading, setLoading] = useState(false);


  const { data, isLoading, error } = useGetNotificationQuery(); // Fetch notifications

  const notifications = data?.data?.notifications ?? [];
  // Keep track of ids of read notifications locally for UI update
  const [readIds, setReadIds] = React.useState<number[]>([]);

  // Simple strip HTML + truncate preview helper
  function getMessagePreview(html = '', maxLength = 60) {
    // Remove HTML tags
    const text = html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
  }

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

  const handleCardPress = async (notification: any) => {
    try {
      // Call the API mutation with notification id in payload (assuming you send id as string)
      await markRead(notification.notification_id.toString()).unwrap();

      // Update local read state to reflect dimming UI
      setReadIds(prev => [...prev, notification.notification_id]);

      // Navigate to detail screen
      navigation.navigate('NotificationDetail',
        {
          title: notification.title,
          message: notification.message,
          time: notification.created_dt,
        }
      );
    } catch (e) {
      console.error('Mark as read failed', e);
      // Optionally show error message here
    }
  };

  const showMarkAllIcon = !isLoading && notifications.length > 0;

  const unreadExists = notifications.some(
    (n: any) => !n.read_at && !readIds.includes(n.notification_id)
  );


  return (
    <PageBackgroundProvider isLoading={isLoading} >
      <View style={styles.safeArea}>
        <NotificationHeader
          onMarkAllRead={() => setAllRead(true)}
          showDoneAllIcon={showMarkAllIcon}
          hasUnread={unreadExists}
        />
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {notifications.length === 0 && !isLoading ? (
            <View style={styles.listEmptyContainer}>
              <Icon
                name={"bell-outline"}
                type={"material-community"}
                size={50}
                color={colors.primary}
              />
              <Text style={styles.listEmptyText}>No Notifications available!</Text>
            </View>
          ) : (
            notifications.map((notification: any) => (
              <NotificationCard
                key={notification.notification_id}
                title={notification.title}
                message={getMessagePreview(notification.message)}
                time={getTimeAgo(notification.created_dt)}
                read={
                  allRead ||
                  !!notification.read_at ||
                  readIds.includes(notification.notification_id)
                }
                onPress={() => handleCardPress(notification)}
              />
            ))
          )}
        </ScrollView>
      </View>
    </PageBackgroundProvider>
  );
};

export default NotificationsScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { padding: 16 },
  listEmptyContainer: {
    flex: 1,
    height: Dimensions.get("window").height * 0.5,
    justifyContent: "center",
    alignItems: "center",
  },
  listEmptyTextContainer: {
    fontSize: 16,
    color: "gray",
    textAlign: "center",
    fontWeight: "500",
    marginVertical: 8,
  },
  listEmptyText: {
    fontSize: fontWithMin(16, 12),
    color: colors.primary,
    textAlign: 'center',
    marginTop: 7,
    fontWeight: 'bold',
    fontStyle: 'italic',
  },
  loaderContainer: {
    flex: 1,
    height: Dimensions.get("window").height * 0.5,
    justifyContent: "center",
    alignItems: "center",
  },

});
