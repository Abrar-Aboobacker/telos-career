"use client";

import React from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

export interface StarRadarChartProps {
  rubric: {
    situation: number;
    task: number;
    action: number;
    result: number;
  };
  className?: string;
}

export function StarRadarChart({ rubric, className = "" }: StarRadarChartProps) {
  const chartData = [
    { subject: "Situation", value: rubric.situation, fullMark: 10 },
    { subject: "Task", value: rubric.task, fullMark: 10 },
    { subject: "Action", value: rubric.action, fullMark: 10 },
    { subject: "Result", value: rubric.result, fullMark: 10 },
  ];

  return (
    <div className={`w-full h-[260px] flex items-center justify-center ${className}`}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={chartData} margin={{ top: 10, right: 25, bottom: 10, left: 25 }}>
          <PolarGrid stroke="#3f3f46" strokeDasharray="3 3" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: "#a1a1aa", fontSize: 11, fontFamily: "monospace" }}
          />
          <PolarRadiusAxis domain={[0, 10]} tick={false} axisLine={false} />
          <Radar
            name="Score"
            dataKey="value"
            stroke="#10b981"
            strokeWidth={2}
            fill="#10b981"
            fillOpacity={0.2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default StarRadarChart;

