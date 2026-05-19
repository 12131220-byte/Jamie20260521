import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

export default function DietContent() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>飲食分析</Text>
            <Text style={styles.headerSubtitle}>患者版本</Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.content}>
          <View style={[styles.card, styles.cardGreen]}>
            <Text style={styles.cardLabel}>今日飲食</Text>
            <Text style={styles.cardValue}>早餐正常，午餐已記錄</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 92 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  headerCenter: { flex: 1, paddingHorizontal: 10 },
  headerTitle: { fontSize: 28, fontWeight: "700", color: "#6A543F", marginBottom: 4 },
  headerSubtitle: { fontSize: 12, color: "#8A7A67" },
  placeholder: { width: 44 },
  content: { gap: 14 },
  card: { borderRadius: 12, padding: 12, borderWidth: 1, borderColor: "#E6DECF", marginBottom: 12 },
  cardGreen: { backgroundColor: "#F2F8F1" },
  cardLabel: { fontSize: 12, fontWeight: "700", color: "#8A7A67", marginBottom: 8 },
  cardValue: { fontSize: 14, fontWeight: "700", color: "#7C9565" },
});
