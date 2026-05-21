import HumanPose from "@/components/HumanPose";
import { Pose, PostureType } from "@/types/types";
import { LyingExerciseController, LyingPhase } from "@/utils/lying-pose-detector";
import { SittingExerciseController, SittingPhase } from "@/utils/sitting-pose-detector";
import { StandingExerciseController, StandingPhase } from "@/utils/standing-pose-detector";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import * as Speech from "expo-speech";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import KegelExerciseProgress, { ExercisePhase } from "./KegelExerciseProgress";

// 新增：步驟說明數據
const STANDING_KEGEL_STEPS = [
  {
    title: "站穩身體，先找到平衡",
    description: "雙腳穩定踩地，肩膀放鬆，先把姿勢站好再開始。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep1.png"),
  },
  {
    title: "輕輕收緊盆底肌",
    description: "像是要停止排尿一樣，輕收下腹與骨盆底肌，不要憋氣。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep2.png"),
  },
  {
    title: "保持節奏，穩定完成",
    description: "依照畫面提示完成每次收縮與放鬆，維持均勻呼吸。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep3.png"),
  },
  {
    title: "放鬆身體，準備下一次",
    description: "每次收縮後記得放鬆，讓肌肉恢復，再進入下一步。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep4.png"),
  },
];

const SITTING_KEGEL_STEPS = [
  {
    title: "穩定坐姿，找回重心",
    description: "臀部坐穩於椅緣，身軀挺直，雙腳平放，穩定呼吸。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep1.png"), 
  },
  {
    title: "輕輕收緊盆底肌",
    description: "想像將骨盆底肌向上提拉，同時嘗試緩緩抬起雙腿，不要憋氣。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep2.png"),
  },
  {
    title: "維持收縮，保持穩定",
    description: "依照畫面提示維持抬腿與收縮，感覺核心與盆底肌的力量。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep3.png"),
  },
  {
    title: "緩緩放下，徹底放鬆",
    description: "結束後慢慢放下雙腿並放鬆，讓肌肉得到充分休息，準備下次練習。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep4.png"),
  },
];

const LYING_KEGEL_STEPS = [
  {
    title: "平躺姿勢，放鬆身心",
    description: "側面入鏡平躺，雙膝彎曲踩地，背部貼平地面，穩定呼吸。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep1.png"), 
  },
  {
    title: "挺起臀部，收縮運動",
    description: "穩定核心後向上挺起臀部（橋式），同時用力收緊骨盆底肌。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep2.png"),
  },
  {
    title: "配合節奏，穩定發力",
    description: "維持臀部抬起並保持收縮，跟隨畫面導引並維持均勻呼吸。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep3.png"),
  },
  {
    title: "緩緩降下，肌肉放鬆",
    description: "緩緩將臀部放回地面，放鬆全身肌肉，讓盆底肌恢復活力。",
    image: require("../../../assets/images/Standing-Kegel-Illustration/StandingkegelStep4.png"),
  },
];

export interface KegelExerciseSessionProps {
  type: PostureType;
  sets: number;
  reps: number;
  restBetweenSets: number;
  onSessionComplete: () => void;
  onSessionCancel: () => void;
}

const KegelExerciseSession: React.FC<KegelExerciseSessionProps> = ({
  type,
  sets,
  reps,
  restBetweenSets,
  onSessionComplete,
  onSessionCancel,
}) => {
  const [phase, setPhase] = useState<StandingPhase | SittingPhase | LyingPhase>(
    type === PostureType.SITTING ? "awaitingSitting" : 
    type === PostureType.LYING ? "awaitingLying" : 
    "awaitingStanding"
  );
  const [currentSet, setCurrentSet] = useState(1);
  const [currentRep, setCurrentRep] = useState(1);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showSteps, setShowSteps] = useState(false); 
  const [stepIndex, setStepIndex] = useState(0); 
  const [dontShowToday, setDontShowToday] = useState(false);

  const standingCtrl = useRef<StandingExerciseController | null>(null);
  const sittingCtrl = useRef<SittingExerciseController | null>(null);
  const lyingCtrl = useRef<LyingExerciseController | null>(null);

  // 當元件載入時檢查是否需要顯示步驟
  useEffect(() => {
    const checkShowSteps = async () => {
      try {
        const lastHideDate = await AsyncStorage.getItem(`hideSteps_${type}`);
        const today = new Date().toDateString();
        
        if (lastHideDate === today) {
          setShowSteps(false);
        } else {
          setStepIndex(0);
          setShowSteps(true);
        }
      } catch (e) {
        setShowSteps(true);
      }
    };
    checkShowSteps();
  }, [type]);

  const currentSteps = 
    type === PostureType.SITTING ? SITTING_KEGEL_STEPS : 
    type === PostureType.LYING ? LYING_KEGEL_STEPS : 
    STANDING_KEGEL_STEPS;
    
  const currentTitle = 
    type === PostureType.SITTING ? "坐姿凱格爾步驟說明" : 
    type === PostureType.LYING ? "躺姿凱格爾步驟說明" :
    "站姿凱格爾步驟說明";

  const handleNextStep = async () => {
    if (stepIndex < currentSteps.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      if (dontShowToday) {
        const today = new Date().toDateString();
        console.log("Saving hideSteps date:", today);
        try {
          await AsyncStorage.setItem(`hideSteps_${type}`, today);
        } catch (e) {
          console.error("Failed to save checkbox preference", e);
        }
      }
      setShowSteps(false);
    }
  };

  const handlePrevStep = () => {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
    }
  };

  useEffect(() => {
    if (standingCtrl.current) {
      standingCtrl.current.destroy();
    }
    if (sittingCtrl.current) {
      sittingCtrl.current.destroy();
    }
    if (lyingCtrl.current) {
      lyingCtrl.current.destroy();
    }

    if (type === PostureType.STANDING) {
      standingCtrl.current = new StandingExerciseController({
        sets,
        reps,
        restBetweenSets,
        holdSeconds: 5,
        repRestSeconds: 2,
        speak: (text) => Speech.speak(text),
        onPhaseChange: (newPhase, rep, set) => {
          setPhase(newPhase);
          setCurrentRep(rep);
          setCurrentSet(set);
        },
        onTick: (sec) => setTimeLeft(sec),
        onComplete: () => setPhase("completed"),
      });
    } else if (type === PostureType.SITTING) {
      sittingCtrl.current = new SittingExerciseController({
        sets,
        reps,
        restBetweenSets,
        holdSeconds: 5,
        repRestSeconds: 2,
        speak: (text) => Speech.speak(text),
        onPhaseChange: (newPhase, rep, set) => {
          setPhase(newPhase);
          setCurrentRep(rep);
          setCurrentSet(set);
        },
        onTick: (sec) => setTimeLeft(sec),
        onComplete: () => setPhase("completed"),
      });
    } else if (type === PostureType.LYING) {
      lyingCtrl.current = new LyingExerciseController({
        sets,
        reps,
        restBetweenSets,
        holdSeconds: 5,
        repRestSeconds: 2,
        speak: (text) => Speech.speak(text),
        onPhaseChange: (newPhase, rep, set) => {
          setPhase(newPhase);
          setCurrentRep(rep);
          setCurrentSet(set);
        },
        onTick: (sec) => setTimeLeft(sec),
        onComplete: () => setPhase("completed"),
      });
    }
  }, [type, sets, reps, restBetweenSets]);

  useEffect(() => {
    // 當元件掛載時，確保重置內部狀態（AsyncStorage 邏輯改到上面了）
    return () => {
      Speech.stop();
      standingCtrl.current?.destroy();
      sittingCtrl.current?.destroy();
      lyingCtrl.current?.destroy();
    };
  }, []);

  const handlePauseToggle = () => {
    const ctrl = 
      type === PostureType.STANDING ? standingCtrl.current : 
      type === PostureType.SITTING ? sittingCtrl.current :
      lyingCtrl.current;
      
    if (!ctrl) return;
    if (phase === "paused") {
      ctrl.resume();
    } else {
      ctrl.pause();
    }
  };

  const handleCancel = () => {
    standingCtrl.current?.destroy();
    sittingCtrl.current?.destroy();
    lyingCtrl.current?.destroy();
    Speech.stop();
    onSessionCancel();
  };

  const handlePoseDetected = (pose: Pose) => {
    if (type === PostureType.STANDING) {
      standingCtrl.current?.onPoseFrame(pose);
    } else if (type === PostureType.SITTING) {
      sittingCtrl.current?.onPoseFrame(pose);
    } else if (type === PostureType.LYING) {
      lyingCtrl.current?.onPoseFrame(pose);
    }
  };

  const mapPhaseToProgressPhase = (p: StandingPhase | SittingPhase | LyingPhase): ExercisePhase => {
    switch (p) {
      case "awaitingStanding":
      case "awaitingSitting": 
      case "awaitingLying": return "setup";
      case "calibrating": return "calibrating";
      case "readyForTiptoe":
      case "readyForLift": return "ready";
      case "holding": return "holding";
      // 💡 修正點：正確對應「等待放下」狀態
      case "awaitingBaseline": return "awaitingBaseline";
      case "repResting": return "repResting";
      case "setResting": return "setResting";
      case "paused": return "paused";
      case "completed": return "completed";
      // 凱格爾特有狀態 (坐/躺)
      case "holdInterrupted": return "holding"; // 中斷時顯示還在進行中
      default: return "ready";
    }
  };

  return (
    <View style={styles.container}>
      <HumanPose
        key={`${sets}-${reps}-${restBetweenSets}`}
        enableKeyPoints={true}
        flipHorizontal={false}
        isBackCamera={false}
        color={"255, 255, 255"}
        onPoseDetected={handlePoseDetected}
        enableSkeleton={true}
        scoreThreshold={0.5}
        mode="multiple"
        isFullScreen={true}
      />

      {showSteps && (
        <Pressable 
          style={styles.stepsOverlay} 
          onPress={() => setShowSteps(false)}
        >
          <View 
            style={styles.stepsBox} 
            onStartShouldSetResponder={() => true}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            <View style={styles.stepsHeader}>
              <Text style={styles.stepsTitle}>{currentTitle}</Text>
              <Text style={styles.stepsCount}>{stepIndex + 1} / {currentSteps.length}</Text>
            </View>
            
            <Image 
              source={currentSteps[stepIndex].image} 
              style={styles.stepImage}
              contentFit="contain"
            />
            
            <View style={styles.stepTextContainer}>
              <Text style={styles.stepTitleText}>{currentSteps[stepIndex].title}</Text>
              <Text style={styles.stepDescText}>{currentSteps[stepIndex].description}</Text>
            </View>

            <Pressable 
              style={styles.checkboxRow} 
              onPress={() => setDontShowToday(!dontShowToday)}
            >
              <View style={[styles.checkbox, dontShowToday && styles.checkboxChecked]}>
                {dontShowToday && <Text style={styles.checkboxTick}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>今日不再顯示步驟說明</Text>
            </Pressable>

            <View style={styles.stepsFooter}>
              {stepIndex > 0 ? (
                <Pressable 
                  style={styles.stepBtn} 
                  onPress={handlePrevStep}
                >
                  <Text style={styles.stepBtnText}>上一步</Text>
                </Pressable>
              ) : (
                <View style={{ width: 100 }} /> // 佔位以保持「下一步」在右側
              )}
              
              <Pressable style={styles.stepBtnPrimary} onPress={handleNextStep}>
                <Text style={styles.stepBtnTextPrimary}>
                  {stepIndex === currentSteps.length - 1 ? "開始運動" : "下一步"}
                </Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      )}

      {!showSteps && (phase === "awaitingStanding" || phase === "awaitingSitting" || phase === "awaitingLying") && (
        <View style={styles.setupOverlay}>
          <View style={styles.setupBox}>
            <Text style={styles.setupTitle}>
              {type === PostureType.SITTING ? "請坐好並以 45° 半側身坐定" : 
               type === PostureType.LYING ? "請平躺並以側面對準鏡頭" :
               "請以 45° 半側身站定"}
            </Text>
            <Text style={styles.setupDesc}>全身入鏡，系統正在鎖定您的骨架...</Text>
            <Pressable style={styles.cancelTextBtn} onPress={handleCancel}>
              <Text style={styles.cancelTextBtnLabel}>取消返回</Text>
            </Pressable>
          </View>
        </View>
      )}

      {phase !== "awaitingStanding" && phase !== "awaitingSitting" && phase !== "awaitingLying" && phase !== "completed" && (
        <View style={styles.hudOverlay} pointerEvents="box-none">
          <KegelExerciseProgress
            type={type}
            sets={sets}
            reps={reps}
            currentSet={currentSet}
            currentRep={currentRep}
            timeRemaining={timeLeft}
            phase={mapPhaseToProgressPhase(phase)}
            onComplete={handleCancel}
            onPause={handlePauseToggle}
            onResume={handlePauseToggle}
            isPaused={phase === "paused"}
          />
        </View>
      )}

      {phase === "completed" && (
        <View style={styles.completedOverlay}>
          <View style={styles.completedModal}>
            <Text style={styles.completedIcon}>🎉</Text>
            <Text style={styles.completedTitle}>恭喜完成！</Text>
            <Text style={styles.completedText}>今天設定的運動目標已達成</Text>
            <Pressable style={styles.completedButton} onPress={onSessionComplete}>
              <Text style={styles.completedButtonText}>返回主畫面</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  hudOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 10 },
  setupOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0, 0, 0, 0.6)", justifyContent: "flex-end", paddingBottom: 60, zIndex: 20 },
  setupBox: { backgroundColor: "rgba(20, 20, 25, 0.95)", marginHorizontal: 24, padding: 24, borderRadius: 20, alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.15)" },
  setupTitle: { color: "#FFF", fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  setupDesc: { color: "#A1A1AA", fontSize: 15, textAlign: "center", marginBottom: 24 },
  cancelTextBtn: { paddingVertical: 8, paddingHorizontal: 16 },
  cancelTextBtnLabel: { color: "#EF4444", fontSize: 16, fontWeight: "600" },
  completedOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.8)", justifyContent: "center", alignItems: "center", zIndex: 100 },
  completedModal: { backgroundColor: "#FFF", borderRadius: 24, padding: 32, alignItems: "center", width: "80%", maxWidth: 340 },
  completedIcon: { fontSize: 64, marginBottom: 16 },
  completedTitle: { fontSize: 24, fontWeight: "bold", color: "#1F2937", marginBottom: 8 },
  completedText: { fontSize: 16, color: "#6B7280", marginBottom: 24, textAlign: "center" },
  completedButton: { backgroundColor: "#10B981", paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12, width: "100%", alignItems: "center" },
  completedButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },

  // 新增步驟說明樣式
  stepsOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0, 0, 0, 0.8)", justifyContent: "center", alignItems: "center", zIndex: 30 },
  stepsBox: { backgroundColor: "#FFF", width: "85%", height: "80%", borderRadius: 28, padding: 20, alignItems: "center", justifyContent: "space-between" },
  stepsHeader: { flexDirection: "row", justifyContent: "space-between", width: "100%", alignItems: "center" },
  stepsTitle: { fontSize: 22, fontWeight: "bold", color: "#1F2937" },
  stepsCount: { fontSize: 18, color: "#6B7280", fontWeight: "600" },
  stepImage: { width: "100%", height: "50%", marginVertical: 6 },
  stepTextContainer: { width: "100%", paddingHorizontal: 10 },
  stepTitleText: { fontSize: 20, fontWeight: "bold", color: "#1F2937", marginBottom: 10, textAlign: "center" },
  stepDescText: { fontSize: 18, color: "#4B5563", textAlign: "center", lineHeight: 26 },
  checkboxRow: { flexDirection: "row", alignItems: "center", paddingVertical: 8, paddingHorizontal: 12 },
  checkbox: { width: 26, height: 26, borderWidth: 2, borderColor: "#10B981", borderRadius: 6, justifyContent: "center", alignItems: "center", marginRight: 10 },
  checkboxChecked: { backgroundColor: "#10B981" },
  checkboxTick: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  checkboxLabel: { fontSize: 18, color: "#374151" },
  stepsFooter: { flexDirection: "row", justifyContent: "space-between", width: "100%" },
  stepBtn: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 14, borderWidth: 1, borderColor: "#D1D5DB" },
  stepBtnDisabled: { opacity: 0.3 },
  stepBtnText: { color: "#4B5563", fontSize: 18, fontWeight: "600" },
  stepBtnPrimary: { paddingVertical: 12, paddingHorizontal: 36, borderRadius: 14, backgroundColor: "#10B981" },
  stepBtnTextPrimary: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
});

export default KegelExerciseSession;