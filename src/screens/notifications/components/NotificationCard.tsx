import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  GestureResponderEvent,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";

export interface NotificationCardProps {
  title: string;
  message?: string;
  time: string;
  buttonText?: string;
  file?: { name: string; size: string };
  read?: boolean;
  onPress?: (event: GestureResponderEvent) => void;
}

const NotificationCard: React.FC<NotificationCardProps> = ({
  title,
  message,
  time,
  buttonText,
  file,
  read,
  onPress,
}) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onPress}
    style={[styles.card, read && styles.readCard]}
  >
    <View style={styles.headerRow}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.time}>{time}</Text>
    </View>

    {message && <Text style={styles.message} numberOfLines={2} ellipsizeMode="tail">{message}</Text>}

    {buttonText && (
      <View style={styles.button}>
        <Text style={styles.buttonText}>{buttonText}</Text>
      </View>
    )}

    {file && (
      <View style={styles.fileContainer}>
        <Icon name="insert-drive-file" size={20} color="#c23e3e" />
        <View style={{ flex: 1, marginLeft: 8 }}>
          <Text style={styles.fileName}>{file.name}</Text>
          <Text style={styles.fileSize}>{file.size}</Text>
        </View>
        <Icon name="download" size={20} color="#c23e3e" />
      </View>
    )}
  </TouchableOpacity>
);

export default NotificationCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  readCard: { opacity: 0.5 },
  headerRow: { flexDirection: "row", justifyContent: "space-between" },
  title: { fontSize: 16, fontWeight: "bold", color: "#000" },
  time: { fontSize: 12, color: "#999" },
  message: { fontSize: 14, color: "#333", marginTop: 8 },
  button: {
    marginTop: 12,
    backgroundColor: "#c23e3e",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: "flex-start",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
  fileContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 10,
  },
  fileName: { fontWeight: "600", color: "#000" },
  fileSize: { fontSize: 12, color: "#666" },
});
