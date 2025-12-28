import React, { useState } from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import i18n from "../localization/i18n";
import { colors } from "react-native-elements";
import Icon from "react-native-vector-icons/Ionicons";

export default function LanguageSwitcher({ textColor = "white", fontSize = 16, textDecorationLine = '', showIcon = true, }) {
  const { t } = useTranslation();
  const login = `screens.login`;
  const [visible, setVisible] = useState(false);

  const switchLanguage = (lang: "en" | "es") => {
    i18n.changeLanguage(lang);
    setVisible(false);
  };

  return (
    <View>
      <TouchableOpacity onPress={() => setVisible(true)}>
        <View style={{ flexDirection: 'row' }}>
          {showIcon && (
            <Icon name="language-outline" size={20} color={textColor} style={{ padding: 15 }} />
          )}
          <Text style={[styles.openBtn, { color: textColor, fontSize, textDecorationLine }]}>
            {t(`${login}.switch_language`)}
          </Text>
        </View>
      </TouchableOpacity>


      <Modal visible={visible} transparent animationType="slide" statusBarTranslucent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {t(`${login}.switch_language`)}
            </Text>

            <TouchableOpacity onPress={() => switchLanguage("en")}>
              <Text style={styles.langOption}>🇬🇧  English</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchLanguage("es")}>
              <Text style={styles.langOption}>🇪🇸  Spanish</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setVisible(false)}>
              <Text style={styles.closeBtn}>
                {"Cancel"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  openBtn: { fontSize: 16, color: "white", padding: 15 },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    margin: 30,
    borderRadius: 10,
    padding: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 15, color: colors.black },
  langOption: { fontSize: 16, paddingVertical: 10, color: "black" },
  closeBtn: { marginTop: 15, color: "red", textAlign: "center" ,  fontSize: 16,},
});
