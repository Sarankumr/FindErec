import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { RootStackParamList } from "../../../navigation/RootStack";
import { colors } from "react-native-elements";

interface NotificationHeaderProps {
  title?: string;
  showDoneAllIcon?: boolean;
  onMarkAllRead?: () => void;
  hasUnread?: boolean;
  navigateToNotificationsOnBack?: boolean;
}
const NotificationHeader: React.FC<NotificationHeaderProps> = ({ title = "Notifications", onMarkAllRead, showDoneAllIcon = true, hasUnread = false, navigateToNotificationsOnBack = false, }) => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const handleBack = () => {
    if (navigateToNotificationsOnBack) {
      navigation.navigate("Notifications");
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleBack}>
        <Icon name="arrow-back" size={24} color="#000" />
      </TouchableOpacity>
      <Text style={styles.title}>{title}</Text>
      {showDoneAllIcon && (
        <TouchableOpacity onPress={onMarkAllRead} disabled={!hasUnread}>
          <Icon name="done-all" size={24} color={hasUnread ? colors.primary : colors.grey3} />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default NotificationHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    textAlign: "left",
    flex: 1,
    marginLeft: 12,
  }

});
