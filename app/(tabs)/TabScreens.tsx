import React from "react";
import DataContent from "./DataContent";
import DietContent from "./DietContent";
import HomeContent from "./HomeContent";
import { KegelPageContent } from "./kegelSport/kegel";
import PatientContent from "./PatientContent";
import { useTab } from "./TabContext";

export default function TabScreens() {
  const { currentTab } = useTab();

  switch (currentTab) {
    case "home":
      return <HomeContent />;
    case "kegel":
      return <KegelPageContent />;
    case "diet":
      return <DietContent />;
    case "data":
      return <DataContent />;
    case "patient":
      return <PatientContent />;
    default:
      return <HomeContent />;
  }
}
