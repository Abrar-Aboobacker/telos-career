import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { ParsedResume } from "@/modules/craft/validators/resume.validator";

const styles = StyleSheet.create({
  page: {
    padding: 36, // Standard 36pt (0.5 inch) margin
    fontFamily: "Helvetica",
    fontSize: 10,
    lineHeight: 1.4,
    color: "#000000",
    backgroundColor: "#ffffff",
  },
  header: {
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    paddingBottom: 8,
  },
  name: {
    fontSize: 20,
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
    color: "#333333",
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    borderBottomWidth: 0.75,
    borderBottomColor: "#000000",
    paddingBottom: 2,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  summaryText: {
    fontSize: 9.5,
    textAlign: "justify",
    marginBottom: 4,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 2,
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
    marginBottom: 2.5,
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
    lineHeight: 1.5,
  },
  skillCategory: {
    fontFamily: "Helvetica-Bold",
  },
});

interface ResumePDFProps {
  data: ParsedResume;
}

export function ResumePDFDocument({ data }: ResumePDFProps) {
  const { personalInfo, experience, education, skills, categorizedSkills } = data;

  const contactItems = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.linkedin,
    personalInfo.github,
  ].filter(Boolean);

  return (
    <Document title={`${personalInfo.name || "Resume"} - CV`}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{personalInfo.name || "CANDIDATE NAME"}</Text>
          <View style={styles.contactRow}>
            {contactItems.map((item, idx) => (
              <Text key={idx}>
                {item}
                {idx < contactItems.length - 1 ? "  |  " : ""}
              </Text>
            ))}
          </View>
        </View>

        {/* Summary */}
        {personalInfo.summary ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summaryText}>{personalInfo.summary}</Text>
          </View>
        ) : null}

        {/* Professional Experience */}
        {experience && experience.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Experience</Text>
            {experience.map((exp, idx) => (
              <View key={idx} style={{ marginBottom: 8 }}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{exp.role}</Text>
                  <Text style={styles.itemMeta}>{exp.duration}</Text>
                </View>
                <Text style={styles.itemSubtitle}>{exp.company}</Text>
                <View style={{ marginTop: 3 }}>
                  {exp.bullets.map((bullet, bIdx) => (
                    <View key={bIdx} style={styles.bulletRow}>
                      <Text style={styles.bulletSymbol}>•</Text>
                      <Text style={styles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* Technical Skills */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Technical Skills</Text>
          {categorizedSkills ? (
            <View>
              {categorizedSkills.languages?.length > 0 && (
                <Text style={styles.skillsText}>
                  <Text style={styles.skillCategory}>Languages: </Text>
                  {categorizedSkills.languages.join(", ")}
                </Text>
              )}
              {categorizedSkills.frameworks?.length > 0 && (
                <Text style={styles.skillsText}>
                  <Text style={styles.skillCategory}>Frameworks & Libraries: </Text>
                  {categorizedSkills.frameworks.join(", ")}
                </Text>
              )}
              {categorizedSkills.developerTools?.length > 0 && (
                <Text style={styles.skillsText}>
                  <Text style={styles.skillCategory}>Developer Tools & Cloud: </Text>
                  {categorizedSkills.developerTools.join(", ")}
                </Text>
              )}
            </View>
          ) : (
            <Text style={styles.skillsText}>{skills.join(", ")}</Text>
          )}
        </View>

        {/* Education */}
        {education && education.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {education.map((edu, idx) => (
              <View key={idx} style={styles.itemHeader}>
                <View>
                  <Text style={styles.itemTitle}>{edu.institution}</Text>
                  <Text style={styles.itemSubtitle}>{edu.degree}</Text>
                </View>
                <Text style={styles.itemMeta}>{edu.year}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

export default ResumePDFDocument;
