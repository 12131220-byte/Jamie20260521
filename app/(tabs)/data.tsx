import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

type DashboardRole = "caregiver" | "patient";

type DashboardCard = {
  title: string;
  subtitle: string;
  value: string;
  detail: string;
  variant: "green" | "orange" | "blue";
};

const DASHBOARD_CONTENT: Record<DashboardRole, DashboardCard[]> = {
  caregiver: [
    {
      title: "翻身數據",
      subtitle: "照護追蹤",
      value: "今天 6 次",
      detail: "平均間隔 2 小時 10 分，姿勢更換記錄正常",
      variant: "blue",
    },
    {
      title: "尿溼數據",
      subtitle: "過去 7 天",
      value: "2.1 次 / 日",
      detail: "較上週下降 15%，目前趨勢穩定",
      variant: "green",
    },
    {
      title: "廁所導航",
      subtitle: "照護提醒",
      value: "最近廁所 38 公尺",
      detail: "適合夜間快速引導，建議保留通道照明",
      variant: "orange",
    },
  ],
  patient: [
    {
      title: "運動時間",
      subtitle: "本週紀錄",
      value: "4 小時 20 分",
      detail: "已完成 5 次凱格爾訓練，連續 7 天有記錄",
      variant: "green",
    },
    {
      title: "尿溼數據",
      subtitle: "過去 7 天",
      value: "2.1 次 / 日",
      detail: "比上週改善 15%，持續保持訓練可再下降",
      variant: "orange",
    },
    {
      title: "廁所導航",
      subtitle: "快速查找",
      value: "最近廁所 38 公尺",
      detail: "可查看地圖與最近路線，外出前先確認位置",
      variant: "blue",
    },
  ],
};

export default function DataPage() {
  const router = useRouter();
  const [role, setRole] = useState<DashboardRole>("patient");

  const handleNavigation = (route: string) => {
    if (route === "home") {
      router.push("/");
    } else if (route === "patient") {
      router.push("/patient-dashboard" as any);
    } else if (route === "kegel") {
      router.push("/kegel" as any);
    } else {
      router.push(route as any);
    }
  };

  const cards = DASHBOARD_CONTENT[role];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>數據儀表板</Text>
            <Text style={styles.headerSubtitle}>
              {role === "caregiver" ? "照護者版本" : "尿失禁患者版本"}
            </Text>
          </View>
          <Pressable style={styles.avatar}>
            <Text style={styles.avatarIcon}>👤</Text>
          </Pressable>
        </View>

        <View style={styles.roleSwitcher}>
          <Pressable
            style={[styles.roleChip, role === "caregiver" && styles.roleChipActive]}
            onPress={() => setRole("caregiver")}
          >
            <Text
              style={[
                styles.roleChipText,
                role === "caregiver" && styles.roleChipTextActive,
              ]}
            >
              照護者
            </Text>
          </Pressable>
          <Pressable
            style={[styles.roleChip, role === "patient" && styles.roleChipActive]}
            onPress={() => setRole("patient")}
          >
            <Text
              style={[
                styles.roleChipText,
                role === "patient" && styles.roleChipTextActive,
              ]}
            >
              尿失禁患者
            </Text>
          </Pressable>
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>登入角色</Text>
          <Text style={styles.heroValue}>
            {role === "caregiver" ? "照護者監測模式" : "患者自我管理模式"}
          </Text>
          <Text style={styles.heroDescription}>
            {role === "caregiver"
              ? "重點查看翻身、尿溼與廁所引導，方便即時照護。"
              : "重點追蹤運動、尿溼與廁所導航，協助維持日常訓練。"}
          </Text>
        </View>

        <View style={styles.content}>
          {cards.map((card) => (
            <View
              key={card.title}
              style={[
                styles.summaryCard,
                card.variant === "green" && styles.greenCard,
                card.variant === "orange" && styles.orangeCard,
                card.variant === "blue" && styles.blueCard,
              ]}
            >
              <Text style={styles.cardLabel}>{card.subtitle}</Text>
              <Text
                style={[
                  styles.cardTitle,
                  card.variant === "orange" && styles.orangeCardValue,
                  card.variant === "blue" && styles.blueCardValue,
                ]}
              >
                {card.title}
              </Text>
              <Text
                style={[
                  styles.cardValue,
                  card.variant === "orange" && styles.orangeCardValue,
                  card.variant === "blue" && styles.blueCardValue,
                ]}
              >
                {card.value}
              </Text>
              <Text style={styles.cardDetail}>{card.detail}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* 底部導航欄 */}
      <View style={styles.bottomNav}>
        <Pressable
          style={styles.navItem}
          onPress={() => handleNavigation("home")}
        >
          <Text style={styles.navLabel}>主頁</Text>
        </Pressable>
        <Pressable
          style={styles.navItem}
          onPress={() => handleNavigation("kegel")}
        >
          <Text style={styles.navLabel}>凱格爾</Text>
        </Pressable>
        <Pressable
          style={styles.navItem}
          onPress={() => handleNavigation("diet")}
        >
          <Text style={styles.navLabel}>飲食</Text>
        </Pressable>
        <Pressable
          style={[styles.navItem, styles.navItemActive]}
          onPress={() => handleNavigation("data")}
        >
          <Text style={[styles.navLabel, styles.navLabelActive]}>數據</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 104,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#6A543F",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#8A7A67",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#EFE7DA",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DCCFB8",
    marginLeft: 12,
  },
  avatarIcon: {
    fontSize: 18,
    color: "#7A6753",
  },
  roleSwitcher: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  roleChip: {
    flex: 1,
    minHeight: 42,
    borderRadius: 14,
    backgroundColor: "#F4EFE6",
    borderWidth: 1,
    borderColor: "#E2D6C5",
    justifyContent: "center",
    alignItems: "center",
  },
  roleChipActive: {
    backgroundColor: "#B68B5A",
    borderColor: "#B68B5A",
  },
  roleChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#7A6753",
  },
  roleChipTextActive: {
    color: "#FFFFFF",
  },
  heroCard: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    backgroundColor: "#FAF7F1",
    borderWidth: 1,
    borderColor: "#E6DECF",
  },
  heroLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#8A7A67",
    marginBottom: 6,
  },
  heroValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#6A543F",
    marginBottom: 8,
  },
  heroDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: "#8A7A67",
  },
  content: {
    gap: 14,
  },
  summaryCard: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    minHeight: 86,
    justifyContent: "center",
  },
  greenCard: {
    backgroundColor: "#F2F8F1",
    borderColor: "#D7E8D4",
  },
  orangeCard: {
    backgroundColor: "#FFF5EB",
    borderColor: "#F1D9BF",
  },
  blueCard: {
    backgroundColor: "#F1F7FD",
    borderColor: "#D5E3F3",
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#8A7A67",
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#6A543F",
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "700",
    color: "#7C9565",
  },
  orangeCardValue: {
    color: "#C57E3D",
  },
  blueCardValue: {
    color: "#4D78A6",
  },
  cardDetail: {
    fontSize: 12,
    lineHeight: 18,
    color: "#8A7A67",
    marginTop: 8,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 16,
    right: 16,
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E6DECF",
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E6DECF",
    borderRadius: 24,
    paddingHorizontal: 8,
    paddingVertical: 8,
    paddingBottom: 10,
    justifyContent: "space-between",
    gap: 6,
  },
  navItem: {
    flex: 1,
    height: 42,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  navItemActive: {
    backgroundColor: "#B68B5A",
  },
  navLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#AA9A84",
  },
  navLabelActive: {
    color: "#FFFFFF",
  },
});
