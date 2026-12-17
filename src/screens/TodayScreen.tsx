import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../auth";
import { DutyButtons } from "../components/duty-buttons";
import { Badge, Card, EmptyState, HeroWash, IconWell, Screen, SectionLabel } from "../components/ui";
import { formatTime, formatWeekday, greetingNow } from "../datetime";
import { iconForProject, prettyType } from "../icons";
import { Pulse, Rise } from "../motion";
import { colors } from "../theme";

export function TodayScreen() {
  const { employee, projects, today, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstName = employee?.name?.split(" ")[0] || "there";
  const onDuty = Boolean(today?.checkedIn && !today?.checkedOut);
  const cutoff = today?.autoCheckoutTime || "8:00 PM";

  const onRefresh = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not refresh");
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl onRefresh={onRefresh} refreshing={busy} tintColor={colors.leaf} />}
      >
        <HeroWash style={styles.hero}>
          <Rise>
            <Text style={styles.date}>{formatWeekday()}</Text>
            <Text style={styles.hello}>
              {greetingNow()}, {firstName}
            </Text>
            <View style={styles.metaRow}>
              <Badge
                icon={employee?.role === "SUPERVISOR" ? "star" : "person"}
                label={employee?.role === "SUPERVISOR" ? "Supervisor" : "Staff"}
                tone="gold"
              />
              <Text style={styles.metaText}>
                {employee?.designation} · {employee?.employeeCode}
              </Text>
            </View>
          </Rise>
        </HeroWash>

        <View style={styles.body}>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Rise delay={90}>
          <Card style={styles.attendance}>
            <View style={styles.row}>
              <View>
                <Text style={styles.cardEyebrow}>Today’s attendance</Text>
                <Text style={styles.cardTitle}>Duty clock</Text>
              </View>
              <Pulse active={onDuty}>
                <Badge
                  icon={today?.checkedOut ? "checkmark-circle" : today?.checkedIn ? "radio-button-on" : "time-outline"}
                  label={
                    today?.autoCheckedOut
                      ? "Auto checked out"
                      : today?.checkedOut
                        ? "Checked out"
                        : today?.checkedIn
                          ? "On duty"
                          : "Not in"
                  }
                  tone={today?.checkedOut ? "muted" : today?.checkedIn ? "gold" : "danger"}
                />
              </Pulse>
            </View>

            <View style={styles.times}>
              <View style={styles.timeTile}>
                <IconWell name="log-in-outline" tone="leaf" />
                <View>
                  <Text style={styles.timeLabel}>Check-in</Text>
                  <Text style={styles.time}>
                    {today?.attendance?.checkInAt ? formatTime(today.attendance.checkInAt) : "—"}
                  </Text>
                  {today?.attendance?.manualEntry ? <Text style={styles.timeLabel}>Marked by admin</Text> : null}
                </View>
              </View>
              <View style={styles.timeTile}>
                <IconWell name="log-out-outline" tone={today?.checkedOut ? "leaf" : "muted"} />
                <View>
                  <Text style={styles.timeLabel}>Check-out</Text>
                  <Text style={styles.time}>
                    {today?.attendance?.checkOutAt ? formatTime(today.attendance.checkOutAt) : "—"}
                  </Text>
                  {today?.autoCheckedOut ? <Text style={styles.timeLabel}>Automatic</Text> : null}
                </View>
              </View>
            </View>

            <DutyButtons />
            <View style={styles.note}>
              <IconWell name={onDuty ? "leaf-outline" : today?.checkedOut ? "checkmark-done-outline" : "time-outline"} size={36} />
              <Text style={styles.noteText}>
                {!today?.checkedIn
                  ? today?.checkinClosed
                    ? `Check-in is closed for today. It opens again tomorrow.`
                    : `Check in when you arrive. Check out asks for today's report. Duty ends automatically at ${cutoff}.`
                  : today.autoCheckedOut
                    ? today.reports.length
                      ? `Duty was checked out automatically at ${cutoff}.`
                      : `Duty was checked out automatically at ${cutoff}. You can still send today's report from the Report tab.`
                    : today.checkedOut
                      ? today.checkinClosed
                        ? "Checked out. Check-in is closed for today."
                        : `Checked out. Check in again if you come back before ${cutoff}.`
                      : `You are on duty. Check out writes today's report, then ends duty. Duty ends automatically at ${cutoff}.`}
              </Text>
            </View>
          </Card>
          </Rise>

          <SectionLabel>Assigned projects</SectionLabel>
          {projects.length === 0 ? (
            <EmptyState
              hint="Ask admin to assign you from the Helpline dashboard."
              icon="briefcase-outline"
              title="No project yet"
            />
          ) : (
            projects.map((project, index) => (
              <Rise key={project.id} delay={140 + index * 60}>
                <Card style={styles.project}>
                  <IconWell name={iconForProject(project.type)} />
                  <View style={{ flex: 1 }}>
                    <Badge label={prettyType(project.type)} />
                    <Text style={styles.projectName}>{project.name}</Text>
                    <Text style={styles.projectMeta}>{project.location || project.code}</Text>
                  </View>
                </Card>
              </Rise>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 28 },
  hero: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 42,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  date: { color: colors.gold, fontWeight: "800", fontSize: 10, letterSpacing: 0.8, textTransform: "uppercase" },
  hello: { color: colors.white, fontSize: 30, fontWeight: "800", marginTop: 8, letterSpacing: -0.7 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 14 },
  metaText: { color: "rgba(255,255,255,0.78)", fontWeight: "600", flex: 1, fontSize: 12 },
  body: { paddingHorizontal: 18, marginTop: -22 },
  attendance: { marginBottom: 22 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  cardEyebrow: { color: colors.muted, fontSize: 9, fontWeight: "800", letterSpacing: 0.8, textTransform: "uppercase" },
  cardTitle: { fontSize: 18, fontWeight: "800", color: colors.ink, marginTop: 2 },
  times: { flexDirection: "row", gap: 10, marginVertical: 16 },
  timeTile: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.canvas,
    borderRadius: 18,
    padding: 10,
  },
  timeLabel: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  time: { fontSize: 18, fontWeight: "800", color: colors.ink, marginTop: 2 },
  note: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.leafSoft, borderRadius: 16, padding: 12, marginTop: 12 },
  noteText: { flex: 1, color: colors.forest, fontWeight: "600", fontSize: 12, lineHeight: 18 },
  project: { flexDirection: "row", gap: 14, alignItems: "center", marginBottom: 10 },
  projectName: { fontSize: 15, fontWeight: "800", color: colors.ink, marginTop: 6 },
  projectMeta: { color: colors.muted, marginTop: 2, fontWeight: "600", fontSize: 12 },
  error: {
    marginBottom: 12,
    backgroundColor: colors.dangerSoft,
    color: colors.danger,
    padding: 12,
    borderRadius: 12,
    overflow: "hidden",
    fontWeight: "600",
  },
});
