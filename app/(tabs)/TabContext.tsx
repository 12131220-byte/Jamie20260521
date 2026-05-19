import React, { createContext, useContext, useState } from "react";

export type TabKey = "home" | "kegel" | "diet" | "data" | "patient";

type TabContextType = {
  currentTab: TabKey;
  setCurrentTab: (t: TabKey) => void;
  hideTabs: boolean;
  setHideTabs: (v: boolean) => void;
};

const TabContext = createContext<TabContextType | null>(null);

export const TabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTab] = useState<TabKey>("home");
  const [hideTabs, setHideTabs] = useState<boolean>(false);
  return (
    <TabContext.Provider value={{ currentTab, setCurrentTab, hideTabs, setHideTabs }}>
      {children}
    </TabContext.Provider>
  );
};

export function useTab() {
  const ctx = useContext(TabContext);
  if (!ctx) throw new Error("useTab must be used within TabProvider");
  return ctx;
}

export default TabContext;
