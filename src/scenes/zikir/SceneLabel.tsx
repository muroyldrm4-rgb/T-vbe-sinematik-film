import React from "react";
import { AbsoluteFill } from "remotion";
import type { ZikirScene } from "../../config/zikir";
import { SERIF } from "../../fonts";

/** Önizlemede sahne etiketi: hangi klibin eksik olduğunu ve sahnenin tarifini gösterir. */
export const SceneLabel: React.FC<{ scene: ZikirScene; path: string }> = ({ scene, path }) => (
  <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 50px 60px", pointerEvents: "none" }}>
    <div
      style={{
        alignSelf: "center",
        textAlign: "center",
        fontFamily: '"DejaVu Sans Mono", "Liberation Mono", monospace',
        fontSize: 22,
        lineHeight: 1.5,
        color: "#ffd9a0",
        background: "rgba(0,0,0,0.6)",
        border: "2px dashed rgba(255,190,110,0.7)",
        borderRadius: 10,
        padding: "10px 20px",
      }}
    >
      <div style={{ fontWeight: 700 }}>⚠ {scene.id} · GEÇİCİ GÖRÜNTÜ · public/{path}</div>
      <div style={{ fontFamily: SERIF, fontSize: 30, color: "#f2e6cf" }}>{scene.note}</div>
    </div>
  </AbsoluteFill>
);
