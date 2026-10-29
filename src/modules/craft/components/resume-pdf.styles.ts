import { StyleSheet } from "@react-pdf/renderer";

export const resumePdfStyles = StyleSheet.create({
  page: {
    padding: 36, // Standard 36pt (0.5 inch) ATS margin
    fontFamily: "Helvetica",
    fontSize: 10,
    lineHeight: 1.4,
    color: "#000000",
    backgroundColor: "#ffffff",
  },
  header: {
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    paddingBottom: 6,
  },
  name: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    fontSize: 9,
    color: "#222222",
  },
  section: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    borderBottomWidth: 0.75,
    borderBottomColor: "#000000",
    paddingBottom: 2,
    marginBottom: 5,
    letterSpacing: 0.5,
  },
  summaryText: {
    fontSize: 9.5,
    textAlign: "justify",
    marginBottom: 2,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 1.5,
  },
  itemTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
  },
  itemSubtitle: {
    fontFamily: "Helvetica-Oblique",
    fontSize: 9.5,
    color: "#222222",
  },
  itemMeta: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#222222",
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 2,
    paddingLeft: 4,
  },
  bulletSymbol: {
    width: 10,
    fontSize: 9,
  },
  bulletText: {
    flex: 1,
    fontSize: 9.5,
  },
  skillsText: {
    fontSize: 9.5,
    lineHeight: 1.4,
  },
  skillCategory: {
    fontFamily: "Helvetica-Bold",
  },
});
