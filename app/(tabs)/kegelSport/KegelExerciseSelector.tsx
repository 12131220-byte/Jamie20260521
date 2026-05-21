import { PostureType } from "@/types/types";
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

type Stage = "select" | "configure";

type ExerciseItem = {
  type: PostureType;
  title: string;
  description: string;
  icon: string;
  color: string;
  lightColor: string;
  details: string[];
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
  {
    type: PostureType.SITTING,
    title: "坐姿凱格爾",
    description: "抬起雙腿、收縮核心",
    icon: "🪑",
    color: "#1D4ED8",
    lightColor: "#EFF6FF",
    details: ["✓ 適合長時間辦公者", "✓ 訓練深層骨盆肌肉", "✓ 改善久坐造成的循環"],
  },
  {
    type: PostureType.LYING,
    title: "躺姿凱格爾",
    description: "拱起臀部、橋式動作",
    icon: "🛏️",
    color: "#7C3AED",
    lightColor: "#F5F3FF",
    details: ["✓ 最高強度訓練", "✓ 穩定脊椎與骨盆", "✓ 產後修復黃金動作"],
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

  useEffect(() => {
    if (visible && initialConfig) {
      if (initialConfig.type) setSelectedType(initialConfig.type);
      if (initialConfig.sets !== undefined) setSets(String(initialConfig.sets));
      if (initialConfig.reps !== undefined) setReps(String(initialConfig.reps));
      if (initialConfig.restBetweenSets !== undefined) {
        setRestSeconds(String(initialConfig.restBetweenSets));
      }
      setStage("configure");
      return;
    }

    if (!visible) {
      setSelectedType(null);
      setSets("3");
      setReps("10");
      setRestSeconds("30");
      setStage("select");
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
      restBetweenSets: finalRest,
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
  }, [selectedType, sets, reps, restSeconds]);

  const handleSelectExercise = (type: PostureType) => {
    setSelectedType(type);
    setStage("configure");
  };

  const handleStartExercise = () => {
    if (!selectedType) return;

    onStartExercise({
      type: selectedType,
      sets: summary.sets,
      reps: summary.reps,
      restBetweenSets: summary.restBetweenSets,
    });

    onClose();
  };

  const handleBack = () => {
    setStage("select");
    setSelectedType(null);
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
              {stage === "select" ? "選擇凱格爾運動" : "運動設定"}
            </Text>
            <View style={{ width: 44 }} />
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {stage === "select" ? (
              <>
                <Text style={styles.sectionHint}>
                  點選運動項目，進入設定與動作指引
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
                    點擊運動後會先進行運動參數設定，設定完成並開啟鏡頭後，系統將顯示詳細動作步驟指引。
                  </Text>
                </View>
              </>
            ) : (
              selectedExercise && (
                <>
                  <View style={[styles.selectedCard, { backgroundColor: selectedExercise.lightColor }]}>
                    <Text style={styles.selectedIcon}>{selectedExercise.icon}</Text>
                    <Text style={[styles.selectedTitle, { color: selectedExercise.color }]}>
                      {selectedExercise.title}
                    </Text>
                    <Text style={styles.selectedDescription}>{selectedExercise.description}</Text>
                  </View>

                  <View style={styles.settingsSection}>
                    <Text style={styles.settingLabel}>總組數</Text>
                    <View style={styles.settingInputRow}>
                      <Pressable style={styles.minusButton} onPress={() => setSets(Math.max(1, summary.sets - 1).toString())}>
                        <Text style={styles.minusButtonText}>−</Text>
                      </Pressable>
                      <TextInput style={styles.settingInput} value={sets} onChangeText={setSets} keyboardType="number-pad" maxLength={2} />
                      <Pressable style={styles.plusButton} onPress={() => setSets(Math.min(10, summary.sets + 1).toString())}>
                        <Text style={styles.plusButtonText}>+</Text>
                      </Pressable>
                    </View>
                    <Text style={styles.settingRange}>(1-10 組)</Text>
                  </View>

                  <View style={styles.settingsSection}>
                    <Text style={styles.settingLabel}>每組次數</Text>
                    <View style={styles.settingInputRow}>
                      <Pressable style={styles.minusButton} onPress={() => setReps(Math.max(1, summary.reps - 1).toString())}>
                        <Text style={styles.minusButtonText}>−</Text>
                      </Pressable>
                      <TextInput style={styles.settingInput} value={reps} onChangeText={setReps} keyboardType="number-pad" maxLength={2} />
                      <Pressable style={styles.plusButton} onPress={() => setReps(Math.min(50, summary.reps + 1).toString())}>
                        <Text style={styles.plusButtonText}>+</Text>
                      </Pressable>
                    </View>
                    <Text style={styles.settingRange}>(1-50 次)</Text>
                  </View>

                  <View style={styles.settingsSection}>
                    <Text style={styles.settingLabel}>組間休息</Text>
                    <View style={styles.settingInputRow}>
                      <Pressable style={styles.minusButton} onPress={() => setRestSeconds(Math.max(0, summary.restBetweenSets - 5).toString())}>
                        <Text style={styles.minusButtonText}>−</Text>
                      </Pressable>
                      <TextInput style={styles.settingInput} value={restSeconds} onChangeText={setRestSeconds} keyboardType="number-pad" maxLength={3} />
                      <Pressable style={styles.plusButton} onPress={() => setRestSeconds(Math.min(120, summary.restBetweenSets + 5).toString())}>
                        <Text style={styles.plusButtonText}>+</Text>
                      </Pressable>
                    </View>
                    <Text style={styles.settingRange}>(0-120 秒)</Text>
                  </View>

                  <View style={styles.summaryCard}>
                    <Text style={styles.summaryTitle}>運動概覽</Text>
                    <View style={styles.summaryRow}><Text style={styles.summaryLabel}>總組數：</Text><Text style={styles.summaryValue}>{summary.sets} 組</Text></View>
                    <View style={styles.summaryRow}><Text style={styles.summaryLabel}>每組次數：</Text><Text style={styles.summaryValue}>{summary.reps} 次</Text></View>
                    <View style={styles.summaryRow}><Text style={styles.summaryLabel}>總次數：</Text><Text style={styles.summaryValue}>{summary.totalReps} 次</Text></View>
                    <View style={styles.summaryDivider} />
                    <View style={styles.summaryRow}><Text style={styles.summaryLabel}>預計耗時：</Text><Text style={styles.summaryValue}>約 {summary.estimatedMinutes} 分鐘</Text></View>
                  </View>
                </>
              )
            )}
          </ScrollView>

          <View style={styles.footer}>
            {stage === "select" ? (
              <Pressable style={styles.cancelButton} onPress={onClose}>
                <Text style={styles.cancelButtonText}>返回</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.startButton} onPress={handleStartExercise}>
                <Text style={styles.startButtonText}>開始運動</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0, 0, 0, 0.5)", justifyContent: "center", alignItems: "center", paddingTop: 24 },
  container: { width: "95%", maxWidth: 500, height: "80%", backgroundColor: "#FFFFFF", borderRadius: 20, overflow: "hidden", flexDirection: "column", marginTop: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#E5E7EB" },
  closeButton: { width: 44, backgroundColor: "transparent", justifyContent: "center", alignItems: "center" },
  closeButtonText: { fontSize: 24, color: "#6B7280" },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#1F2937" },
  content: { flex: 1, paddingHorizontal: 16, paddingVertical: 16 },
  sectionHint: { fontSize: 14, color: "#6B7280", marginBottom: 16, textAlign: "center" },
  exerciseCard: { backgroundColor: "#F9FAFB", borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: "#E5E7EB" },
  exerciseHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  exerciseIcon: { fontSize: 32, marginRight: 12 },
  exerciseInfo: { flex: 1 },
  exerciseTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937", marginBottom: 4 },
  exerciseDescription: { fontSize: 13, color: "#6B7280" },
  arrowIcon: { fontSize: 24, color: "#D1D5DB" },
  exerciseDetails: { paddingLeft: 44, gap: 6 },
  detailText: { fontSize: 12, color: "#4B5563", lineHeight: 18 },
  tipCard: { backgroundColor: "#FEF3C7", borderRadius: 12, padding: 12, marginTop: 16, borderLeftWidth: 4, borderLeftColor: "#F59E0B" },
  tipTitle: { fontSize: 14, fontWeight: "700", color: "#92400E", marginBottom: 6 },
  tipText: { fontSize: 12, color: "#78350F", lineHeight: 18 },
  selectedCard: { borderRadius: 12, padding: 20, marginBottom: 16, alignItems: "center" },
  selectedIcon: { fontSize: 48, marginBottom: 12 },
  selectedTitle: { fontSize: 18, fontWeight: "700", marginBottom: 6 },
  selectedDescription: { fontSize: 14, color: "#6B7280", textAlign: "center" },
  settingsSection: { marginBottom: 20 },
  settingLabel: { fontSize: 16, fontWeight: "600", color: "#374151", marginBottom: 12 },
  settingInputRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  minusButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#F3F4F6", justifyContent: "center", alignItems: "center" },
  minusButtonText: { fontSize: 24, color: "#4B5563" },
  plusButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#F3F4F6", justifyContent: "center", alignItems: "center" },
  plusButtonText: { fontSize: 24, color: "#4B5563" },
  settingInput: { flex: 1, height: 40, backgroundColor: "#F9FAFB", borderRadius: 8, borderWidth: 1, borderColor: "#D1D5DB", textAlign: "center", fontSize: 16, color: "#1F2937" },
  settingRange: { fontSize: 12, color: "#9CA3AF", marginTop: 4 },
  summaryCard: { backgroundColor: "#F3F4F6", borderRadius: 12, padding: 16, marginTop: 16 },
  summaryTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937", marginBottom: 12 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: "#4B5563" },
  summaryValue: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  summaryDivider: { height: 1, backgroundColor: "#D1D5DB", marginVertical: 8 },
  footer: { flexDirection: "row", padding: 16, borderTopWidth: 1, borderTopColor: "#E5E7EB", gap: 12 },
  cancelButton: { flex: 1, height: 48, borderRadius: 12, backgroundColor: "#F3F4F6", justifyContent: "center", alignItems: "center" },
  cancelButtonText: { fontSize: 16, fontWeight: "600", color: "#4B5563" },
  backButton: { flex: 1, height: 48, borderRadius: 12, borderWidth: 1, borderColor: "#D1D5DB", justifyContent: "center", alignItems: "center" },
  backButtonText: { fontSize: 16, fontWeight: "600", color: "#4B5563" },
  startButton: { flex: 2, height: 48, borderRadius: 12, backgroundColor: "#0F766E", justifyContent: "center", alignItems: "center" },
  startButtonText: { fontSize: 16, fontWeight: "600", color: "#FFFFFF" },
});

export default KegelExerciseSelector;