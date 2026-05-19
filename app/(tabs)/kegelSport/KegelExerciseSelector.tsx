import { PostureType } from "@/types/types";
import { Image } from "expo-image";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

export interface KegelExerciseConfig {
  type: PostureType;
  sets: number;
  reps: number;
  restBetweenSets: number;
}

interface KegelExerciseSelectorProps {
  visible: boolean;
  onClose: () => void;
  onStartExercise: (config: KegelExerciseConfig) => void;
  initialConfig?: Partial<KegelExerciseConfig> | null;
}

type Stage = "select" | "detail" | "configure";

type ExerciseItem = {
  type: PostureType;
  title: string;
  description: string;
  icon: string;
  color: string;
  lightColor: string;
  details: string[];
};

type StandingKegelStep = {
  title: string;
  description: string;
  image: any;
};

const KEGEL_EXERCISES: ExerciseItem[] = [
  {
    type: PostureType.STANDING,
    title: "站姿凱格爾",
    description: "墊起腳尖、夾緊臀部",
    icon: "🧍",
    color: "#0F766E",
    lightColor: "#E6FFFB",
    details: ["✓ 鍛鍊臀肌和骨盆底肌肉", "✓ 改善身體平衡", "✓ 增強腿部力量"],
  },
];

const STANDING_KEGEL_STEPS: StandingKegelStep[] = [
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

const clamp = (value: string, fallback: number, min: number, max: number) => {
  const parsed = parseInt(value, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.max(min, Math.min(max, parsed));
};

const KegelExerciseSelector: React.FC<KegelExerciseSelectorProps> = ({
  visible,
  onClose,
  onStartExercise,
  initialConfig = null,
}) => {
  const [selectedType, setSelectedType] = useState<PostureType | null>(null);
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [restSeconds, setRestSeconds] = useState("30");
  const [stage, setStage] = useState<Stage>("select");
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    if (visible && initialConfig) {
      if (initialConfig.type) setSelectedType(initialConfig.type);
      if (initialConfig.sets !== undefined) setSets(String(initialConfig.sets));
      if (initialConfig.reps !== undefined) setReps(String(initialConfig.reps));
      if (initialConfig.restBetweenSets !== undefined) {
        setRestSeconds(String(initialConfig.restBetweenSets));
      }
      setStage("detail");
      setPageIndex(0);
      return;
    }

    if (!visible) {
      setSelectedType(null);
      setSets("3");
      setReps("10");
      setRestSeconds("30");
      setStage("select");
      setPageIndex(0);
    }
  }, [visible, initialConfig]);

  const selectedExercise = useMemo(
    () => KEGEL_EXERCISES.find((item) => item.type === selectedType) ?? null,
    [selectedType],
  );

  const summary = useMemo(() => {
    const finalSets = clamp(sets, 3, 1, 10);
    const finalReps = clamp(reps, 10, 1, 50);
    const finalRest = clamp(restSeconds, 30, 0, 120);

    return {
      sets: finalSets,
      reps: finalReps,
      restSeconds: finalRest,
      totalReps: finalSets * finalReps,
      estimatedMinutes: Math.max(
        1,
        Math.ceil(
          ((finalSets * finalReps * 5) +
            (Math.max(0, finalSets - 1) * finalRest)) /
            60,
        ),
      ),
    };
  }, [sets, reps, restSeconds]);

  const handleSelectExercise = (type: PostureType) => {
    setSelectedType(type);
    setStage("detail");
    setPageIndex(0);
  };

  const handleConfirmExercise = () => {
    setStage("configure");
  };

  const handleStartExercise = () => {
    if (!selectedType) return;

    onStartExercise({
      type: selectedType,
      sets: summary.sets,
      reps: summary.reps,
      restBetweenSets: summary.restSeconds,
    });

    setSelectedType(null);
    setStage("select");
    setSets("3");
    setReps("10");
    setRestSeconds("30");
    onClose();
  };

  const handleBack = () => {
    if (stage === "configure") {
      setStage("detail");
      return;
    }

    if (stage === "detail") {
      if (pageIndex > 0) {
        setPageIndex((current) => current - 1);
        return;
      }
      setSelectedType(null);
      setStage("select");
      return;
    }

    setSelectedType(null);
    setStage("select");
  };

  const handleNext = () => {
    if (stage !== "detail") {
      handleConfirmExercise();
      return;
    }

    const lastIndex = STANDING_KEGEL_STEPS.length - 1;
    if (pageIndex < lastIndex) {
      setPageIndex((current) => current + 1);
      return;
    }

    handleConfirmExercise();
  };

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </Pressable>
            <Text style={styles.headerTitle}>
              {stage === "select"
                ? "選擇凱格爾運動"
                : stage === "detail"
                  ? "站姿凱格爾步驟說明"
                  : "運動設定"}
            </Text>
            <View style={{ width: 44 }} />
          </View>

          {stage === "select" ? (
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionHint}>
                點選站姿凱格爾，先確認內容，再進入組數設定
              </Text>

              {KEGEL_EXERCISES.map((exercise) => (
                <Pressable
                  key={exercise.type}
                  style={styles.exerciseCard}
                  onPress={() => handleSelectExercise(exercise.type)}
                >
                  <View style={styles.exerciseHeader}>
                    <Text style={styles.exerciseIcon}>{exercise.icon}</Text>
                    <View style={styles.exerciseInfo}>
                      <Text style={styles.exerciseTitle}>{exercise.title}</Text>
                      <Text style={styles.exerciseDescription}>
                        {exercise.description}
                      </Text>
                    </View>
                    <Text style={styles.arrowIcon}>›</Text>
                  </View>

                  <View style={styles.exerciseDetails}>
                    {exercise.details.map((detail, idx) => (
                      <Text key={idx} style={styles.detailText}>
                        {detail}
                      </Text>
                    ))}
                  </View>
                </Pressable>
              ))}

              <View style={styles.tipCard}>
                <Text style={styles.tipTitle}>💡 貼士</Text>
                <Text style={styles.tipText}>
                  目前僅提供站姿凱格爾訓練，確認內容後才會進入組數與次數設定。
                </Text>
              </View>
            </ScrollView>
          ) : stage === "detail" ? (
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {selectedExercise && (
                <>
                  <View style={styles.stepCard}>
                    <Image
                      source={STANDING_KEGEL_STEPS[pageIndex].image}
                      style={styles.stepImage}
                      contentFit="contain"
                    />
                    <View style={styles.stepTextBlock}>
                      <Text style={styles.stepIndexText}>
                        STEP {String(pageIndex + 1).padStart(2, "0")}
                      </Text>
                      <Text style={styles.stepTitle}>
                        {STANDING_KEGEL_STEPS[pageIndex].title}
                      </Text>
                      <Text style={styles.stepDescription}>
                        {STANDING_KEGEL_STEPS[pageIndex].description}
                      </Text>
                    </View>
                  </View>
                </>
              )}
            </ScrollView>
          ) : (
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {selectedExercise && (
                <>
                  <View
                    style={[
                      styles.selectedCard,
                      { backgroundColor: selectedExercise.lightColor },
                    ]}
                  >
                    <Text style={styles.selectedIcon}>{selectedExercise.icon}</Text>
                    <Text
                      style={[
                        styles.selectedTitle,
                        { color: selectedExercise.color },
                      ]}
                    >
                      {selectedExercise.title}
                    </Text>
                    <Text style={styles.selectedDescription}>
                      {selectedExercise.description}
                    </Text>
                  </View>

                  <View style={styles.settingsSection}>
                    <Text style={styles.settingLabel}>組數</Text>
                    <View style={styles.settingInputRow}>
                      <Pressable
                        style={styles.minusButton}
                        onPress={() =>
                          setSets(Math.max(1, summary.sets - 1).toString())
                        }
                      >
                        <Text style={styles.minusButtonText}>−</Text>
                      </Pressable>
                      <TextInput
                        style={styles.settingInput}
                        value={sets}
                        onChangeText={setSets}
                        keyboardType="number-pad"
                        maxLength={2}
                      />
                      <Pressable
                        style={styles.plusButton}
                        onPress={() =>
                          setSets(Math.min(10, summary.sets + 1).toString())
                        }
                      >
                        <Text style={styles.plusButtonText}>+</Text>
                      </Pressable>
                    </View>
                    <Text style={styles.settingRange}>(1-10 組)</Text>
                  </View>

                  <View style={styles.settingsSection}>
                    <Text style={styles.settingLabel}>每組次數</Text>
                    <View style={styles.settingInputRow}>
                      <Pressable
                        style={styles.minusButton}
                        onPress={() =>
                          setReps(Math.max(1, summary.reps - 1).toString())
                        }
                      >
                        <Text style={styles.minusButtonText}>−</Text>
                      </Pressable>
                      <TextInput
                        style={styles.settingInput}
                        value={reps}
                        onChangeText={setReps}
                        keyboardType="number-pad"
                        maxLength={2}
                      />
                      <Pressable
                        style={styles.plusButton}
                        onPress={() =>
                          setReps(Math.min(50, summary.reps + 1).toString())
                        }
                      >
                        <Text style={styles.plusButtonText}>+</Text>
                      </Pressable>
                    </View>
                    <Text style={styles.settingRange}>(1-50 次)</Text>
                  </View>

                  <View style={styles.settingsSection}>
                    <Text style={styles.settingLabel}>組間休息</Text>
                    <View style={styles.settingInputRow}>
                      <Pressable
                        style={styles.minusButton}
                        onPress={() =>
                          setRestSeconds(Math.max(0, summary.restSeconds - 5).toString())
                        }
                      >
                        <Text style={styles.minusButtonText}>−</Text>
                      </Pressable>
                      <TextInput
                        style={styles.settingInput}
                        value={restSeconds}
                        onChangeText={setRestSeconds}
                        keyboardType="number-pad"
                        maxLength={3}
                      />
                      <Pressable
                        style={styles.plusButton}
                        onPress={() =>
                          setRestSeconds(
                            Math.min(120, summary.restSeconds + 5).toString(),
                          )
                        }
                      >
                        <Text style={styles.plusButtonText}>+</Text>
                      </Pressable>
                    </View>
                    <Text style={styles.settingRange}>(0-120 秒)</Text>
                  </View>

                  <View style={styles.summaryCard}>
                    <Text style={styles.summaryTitle}>運動概覽</Text>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>總組數：</Text>
                      <Text style={styles.summaryValue}>{summary.sets} 組</Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>每組次數：</Text>
                      <Text style={styles.summaryValue}>{summary.reps} 次</Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>總次數：</Text>
                      <Text style={styles.summaryValue}>{summary.totalReps} 次</Text>
                    </View>
                    <View style={styles.summaryDivider} />
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>預計耗時：</Text>
                      <Text style={styles.summaryValue}>
                        約 {summary.estimatedMinutes} 分鐘
                      </Text>
                    </View>
                  </View>
                </>
              )}
            </ScrollView>
          )}

          <View style={styles.footer}>
            {stage === "select" ? (
              <Pressable style={styles.cancelButton} onPress={onClose}>
                <Text style={styles.cancelButtonText}>返回</Text>
              </Pressable>
            ) : stage === "detail" ? (
              <>
                <Pressable style={styles.backButton} onPress={handleBack}>
                  <Text style={styles.backButtonText}>上一步</Text>
                </Pressable>
                <Pressable style={styles.startButton} onPress={handleNext}>
                  <Text style={styles.startButtonText}>下一步</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Pressable style={styles.backButton} onPress={handleBack}>
                  <Text style={styles.backButtonText}>上一步</Text>
                </Pressable>
                <Pressable style={styles.startButton} onPress={handleStartExercise}>
                  <Text style={styles.startButtonText}>開始運動</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 24,
  },
  container: {
    width: "95%",
    maxWidth: 500,
    height: "80%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    flexDirection: "column",
    marginTop: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  closeButton: {
    width: 44,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 24,
    color: "#6B7280",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionHint: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 16,
    textAlign: "center",
  },
  exerciseCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  exerciseHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  exerciseIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  exerciseDescription: {
    fontSize: 13,
    color: "#6B7280",
  },
  arrowIcon: {
    fontSize: 24,
    color: "#D1D5DB",
  },
  exerciseDetails: {
    paddingLeft: 44,
    gap: 6,
  },
  detailText: {
    fontSize: 12,
    color: "#4B5563",
    lineHeight: 18,
  },
  tipCard: {
    backgroundColor: "#FEF3C7",
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#F59E0B",
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#92400E",
    marginBottom: 6,
  },
  tipText: {
    fontSize: 12,
    color: "#78350F",
    lineHeight: 18,
  },
  selectedCard: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: "center",
  },
  selectedIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  selectedTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  selectedDescription: {
    fontSize: 13,
    color: "#6B7280",
  },
  detailCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  detailCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  detailBullet: {
    fontSize: 18,
    color: "#0F766E",
    marginRight: 8,
    lineHeight: 22,
  },
  detailRowText: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
  detailCardNote: {
    marginTop: 12,
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
  },
  stepIntroCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  stepIntroTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 6,
  },
  stepIntroText: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 19,
  },
  stepList: {
    gap: 12,
  },
  pagerContainer: {
    flex: 1,
    marginBottom: 12,
  },
  pager: {
    width: "100%",
  },
  page: {
    width: 360,
    marginRight: 0,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    paddingVertical: 4,
  },
  pageImage: {
    width: "100%",
    height: 220,
    borderRadius: 0,
    backgroundColor: "#FFFFFF",
  },
  pageTextBlock: {
    paddingTop: 12,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  stepImage: {
    width: "64%",
    aspectRatio: 9 / 16,
    alignSelf: "center",
    backgroundColor: "#F3F4F6",
  },
  stepTextBlock: {
    padding: 14,
  },
  stepIndexText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F766E",
    marginBottom: 6,
    letterSpacing: 0.4,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 16,
    color: "#374151",
    lineHeight: 22,
    textAlign: "center",
  },
  settingsSection: {
    marginBottom: 16,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 8,
  },
  settingInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  minusButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  minusButtonText: {
    fontSize: 20,
    color: "#374151",
    fontWeight: "700",
  },
  plusButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0F766E",
    justifyContent: "center",
    alignItems: "center",
  },
  plusButtonText: {
    fontSize: 20,
    color: "#FFFFFF",
    fontWeight: "700",
  },
  settingInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    textAlign: "center",
    fontSize: 16,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
  settingRange: {
    marginTop: 6,
    fontSize: 12,
    color: "#6B7280",
  },
  summaryCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  summaryDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 8,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  cancelButton: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#374151",
  },
  backButton: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: "#E5E7EB",
    paddingVertical: 14,
    alignItems: "center",
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#374151",
  },
  startButton: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    paddingVertical: 14,
    alignItems: "center",
  },
  startButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});

export default KegelExerciseSelector;
