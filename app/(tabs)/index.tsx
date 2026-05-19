import React from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { useTab } from "./TabContext";
import TabScreens from "./TabScreens";

export default function HomePage() {
  const { currentTab, setCurrentTab, hideTabs } = useTab();

  const handleNavigation = (route: string) => {
    if (route === "patient") setCurrentTab("patient");
    else if (route === "kegel") setCurrentTab("kegel");
    else if (route === "diet") setCurrentTab("diet");
    else if (route === "data") setCurrentTab("data");
    else setCurrentTab("home");
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.mainContent}>
        <TabScreens />
      </View>

      {!hideTabs && (
        <View style={styles.bottomNav}>
        <Pressable
          style={[styles.navItem, currentTab === "home" && styles.navItemActive]}
          onPress={() => handleNavigation("home")}
        >
          <Text style={[styles.navLabel, currentTab === "home" && styles.navLabelActive]}>主頁</Text>
        </Pressable>
        <Pressable
          style={[styles.navItem, currentTab === "kegel" && styles.navItemActive]}
          onPress={() => handleNavigation("kegel")}
        >
          <Text style={[styles.navLabel, currentTab === "kegel" && styles.navLabelActive]}>凱格爾</Text>
        </Pressable>
        <Pressable
          style={[styles.navItem, currentTab === "diet" && styles.navItemActive]}
          onPress={() => handleNavigation("diet")}
        >
          <Text style={[styles.navLabel, currentTab === "diet" && styles.navLabelActive]}>飲食</Text>
        </Pressable>
        <Pressable
          style={[styles.navItem, currentTab === "data" && styles.navItemActive]}
          onPress={() => handleNavigation("data")}
        >
          <Text style={[styles.navLabel, currentTab === "data" && styles.navLabelActive]}>數據</Text>
        </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  mainContent: {
    flex: 1,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 16,
    right: 16,
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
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
