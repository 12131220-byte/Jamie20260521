import React from "react";
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function HomeContent() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>健康管理</Text>
            <Text style={styles.headerSubtitle}>患者首頁</Text>
          </View>
          <Pressable style={styles.avatar}>
            <Text style={styles.avatarIcon}>👤</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>💪</Text>
            <View style={styles.cardTitle}>
              <Text style={styles.cardTitleText}>運動時間</Text>
              <Text style={styles.cardSubtitle}>本週數據</Text>
            </View>
          </View>
        </View>

        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 80 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  headerLeft: { flex: 1 },
  headerTitle: { fontSize: 28, fontWeight: "700", color: "#6A543F", marginBottom: 4 },
  headerSubtitle: { fontSize: 12, color: "#8A7A67" },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#EFE7DA", justifyContent: "center", alignItems: "center" },
  avatarIcon: { fontSize: 18, color: "#7A6753" },
  card: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: "#E5E7EB" },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  cardIcon: { fontSize: 24, marginRight: 12 },
  cardTitle: { flex: 1 },
  cardTitleText: { fontSize: 14, fontWeight: "600", color: "#6A543F" },
  cardSubtitle: { fontSize: 11, color: "#8A7A67", marginTop: 2 },
  spacer: { height: 40 },
});
