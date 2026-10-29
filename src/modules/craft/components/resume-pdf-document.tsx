import React from "react";
import { Document, Page, Text, View } from "@react-pdf/renderer";

import type { ParsedResume } from "@/modules/craft/validators/resume.validator";

import { resumePdfStyles as styles } from "./resume-pdf.styles";

interface ResumePDFProps {
  data: ParsedResume;
}

export function ResumePDFDocument({ data }: ResumePDFProps) {
  const {
    personalInfo,
    experience,
    education,
    skills,
    categorizedSkills,
    projects,
  } = data;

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

        {/* Professional Summary */}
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
              <View key={idx} style={{ marginBottom: 6 }}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{exp.role}</Text>
                  <Text style={styles.itemMeta}>{exp.duration}</Text>
                </View>
                <Text style={styles.itemSubtitle}>{exp.company}</Text>
                <View style={{ marginTop: 2 }}>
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

        {/* Projects */}
        {projects && projects.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map((proj, idx) => (
              <View key={idx} style={{ marginBottom: 5 }}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{proj.name}</Text>
                  {proj.duration ? <Text style={styles.itemMeta}>{proj.duration}</Text> : null}
                </View>
                {proj.description ? (
                  <Text style={styles.summaryText}>{proj.description}</Text>
                ) : null}
                {proj.bullets && proj.bullets.length > 0 ? (
                  <View style={{ marginTop: 2 }}>
                    {proj.bullets.map((b, bIdx) => (
                      <View key={bIdx} style={styles.bulletRow}>
                        <Text style={styles.bulletSymbol}>•</Text>
                        <Text style={styles.bulletText}>{b}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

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
