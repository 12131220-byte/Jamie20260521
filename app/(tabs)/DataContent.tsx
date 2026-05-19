import React from "react";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

export default function DataContent() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>數據儀表板</Text>
            <Text style={styles.headerSubtitle}>尿失禁患者版本</Text>
          </View>
          <Pressable style={styles.avatar}>
            <Text style={styles.avatarIcon}>👤</Text>
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={[styles.summaryCard, styles.greenCard]}>
            <Text style={styles.cardLabel}>運動時間</Text>
            <Text style={styles.cardValue}>5/11 運動10分鐘，評分:80分</Text>
          </View>

          <View style={[styles.summaryCard, styles.orangeCard]}>
            <Text style={styles.cardLabel}>尿溼數據</Text>
            <Text style={[styles.cardValue, styles.orangeCardValue]}>5/11 14:00 尿75c.c.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollContent: { flex: 1, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 104 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  headerLeft: { flex: 1 },
  headerTitle: { fontSize: 28, fontWeight: "700", color: "#6A543F", marginBottom: 4 },
  headerSubtitle: { fontSize: 12, color: "#8A7A67" },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#EFE7DA", justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: "#DCCFB8", marginLeft: 12 },
  avatarIcon: { fontSize: 18, color: "#7A6753" },
  content: { gap: 14 },
  summaryCard: { borderRadius: 14, padding: 16, borderWidth: 1, minHeight: 86, justifyContent: "center" },
  greenCard: { backgroundColor: "#F2F8F1", borderColor: "#D7E8D4" },
  orangeCard: { backgroundColor: "#FFF5EB", borderColor: "#F1D9BF" },
  cardLabel: { fontSize: 12, fontWeight: "700", color: "#8A7A67", marginBottom: 10 },
  cardValue: { fontSize: 18, lineHeight: 26, fontWeight: "700", color: "#7C9565" },
  orangeCardValue: { color: "#C57E3D" },
});
