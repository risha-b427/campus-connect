import { StyleSheet } from "react-native";

import { colors, fonts, radius, space } from "@/shared/ui/theme";

export const authStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.page,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: space.xl,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },
  title: {
    ...fonts.display,
  },
  subtitle: {
    ...fonts.body,
    color: colors.inkSoft,
    marginTop: space.xs,
    marginBottom: space.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.lineStrong,
    borderWidth: 1.5,
    borderRadius: radius.lg,
    padding: space.xl,
  },
  label: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.ink,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.page,
    marginBottom: space.lg,
  },
  forgotLink: {
    alignSelf: "flex-end",
    color: colors.ink,
    fontSize: 14,
    fontWeight: "700",
    textDecorationLine: "underline",
    marginTop: -6,
    marginBottom: space.lg,
  },
  error: {
    color: colors.danger,
    fontWeight: "600",
    marginBottom: space.lg,
  },
  message: {
    color: colors.success,
    fontWeight: "600",
    marginBottom: space.lg,
  },
  button: {
    backgroundColor: colors.ink,
    borderRadius: radius.md,
    minHeight: 50,
    justifyContent: "center",
    alignItems: "center",
    marginTop: space.xs,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "800",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: space.xl,
  },
  switchText: {
    color: colors.inkSoft,
    fontSize: 15,
  },
  switchLink: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800",
    textDecorationLine: "underline",
  },
});
