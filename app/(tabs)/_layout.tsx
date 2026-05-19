import { Stack } from "expo-router";
import { TabProvider } from "./TabContext";

export default function RootLayout() {
  return (
    <TabProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="kegel" />
        <Stack.Screen name="patient-dashboard" />
        <Stack.Screen name="diet" />
        <Stack.Screen name="data" />
      </Stack>
    </TabProvider>
  );
}
