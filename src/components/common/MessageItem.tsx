import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import UserAvatar from "./UserAvatar";
import { colors, spacing } from "../../constants/theme";

interface MessageItemProps {
  senderName: string;
  senderRole?: string;
  preview: string;
  time: string;
  isUnread?: boolean;
  onPress?: () => void;
}

const MessageItem: React.FC<MessageItemProps> = ({
  senderName,
  senderRole,
  preview,
  time,
  isUnread = false,
  onPress,
}) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {isUnread && <View style={styles.unreadDot} />}

      <UserAvatar
        name={senderName}
        size={48}
        role={senderRole}
      />

      <View style={styles.content}>
        <Text style={styles.senderName}>{senderName}</Text>
        <Text style={styles.preview} numberOfLines={2}>
          {preview}
        </Text>
      </View>

      <Text style={styles.time}>{time}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    backgroundColor: colors.white,
    marginBottom: spacing.sm,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    position: "relative",
  },
  unreadDot: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    width: 10,
    height: 10,
    backgroundColor: colors.error,
    borderRadius: 5,
    shadowColor: colors.white,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 3,
  },
  content: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.sm,
  },
  senderName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.surface.onSurface,
    marginBottom: spacing.xs / 2,
  },
  preview: {
    fontSize: 13,
    color: colors.surface.onSurfaceVariant,
    lineHeight: 18,
  },
  time: {
    fontSize: 12,
    color: colors.surface.onSurfaceVariant,
    fontWeight: "600",
  },
});

export default MessageItem;
