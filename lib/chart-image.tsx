import { ImageResponse } from "next/og"
import { loadFont } from "./og"
import type { ReportChart } from "./report"
import { site } from "./site"

export const chartSize = { width: 1200, height: 720 }

const PLOT = { left: 110, top: 170, width: 1040, height: 400 }
const BAR_WIDTH = 24
const INK = { strong: "#222", muted: "#666", line: "#e4e4e4", bar: "#2370cd" }

/** 値を直接書く棒（最大・最小と両端。隣の棒の値と重なる端は書かない） */
const labeledIndexes = (values: number[]): Set<number> => {
  const extremes = [
    values.indexOf(Math.max(...values)),
    values.indexOf(Math.min(...values)),
  ]
  const ends = [0, values.length - 1].filter((end) =>
    extremes.every((e) => Math.abs(e - end) !== 1)
  )
  return new Set([...extremes, ...ends])
}

/** 引用・転載できる棒グラフの画像（投稿年ごとの1系列） */
export const renderChart = async (
  chart: ReportChart
): Promise<ImageResponse> => {
  const { title, subtitle, source, ticks, format, rows } = chart
  const credit = `出典: ${site.name}（${new URL(site.url).host}）`
  const tickLabels = ticks.map(format)
  const values = rows.map((r) => r.value)
  const labels = values.map(format)
  const font = await loadFont(
    [title, subtitle, source, credit, ...tickLabels, ...labels].join("") +
      rows.map((r) => r.label).join("") +
      "データ: "
  )
  if (!font) throw new Error("グラフ用のフォントを取得できませんでした")
  const max = ticks[ticks.length - 1]
  const y = (value: number) => (value / max) * PLOT.height
  const band = PLOT.width / rows.length
  const labeled = labeledIndexes(values)
  return new ImageResponse(
    <div
      style={{
        background: "#fff",
        color: INK.strong,
        display: "flex",
        fontFamily: "Noto Sans JP",
        height: "100%",
        position: "relative",
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          left: 50,
          position: "absolute",
          top: 36,
        }}
      >
        <div style={{ display: "flex", fontSize: 40 }}>{title}</div>
        <div
          style={{
            color: INK.muted,
            display: "flex",
            fontSize: 24,
            marginTop: 6,
          }}
        >
          {subtitle}
        </div>
      </div>
      {ticks.map((tick, i) => (
        <div
          key={tick}
          style={{
            alignItems: "center",
            display: "flex",
            height: 24,
            left: 0,
            position: "absolute",
            top: PLOT.top + PLOT.height - y(tick) - 12,
            width: PLOT.left + PLOT.width,
          }}
        >
          <div
            style={{
              color: INK.muted,
              display: "flex",
              fontSize: 18,
              justifyContent: "flex-end",
              paddingRight: 12,
              width: PLOT.left,
            }}
          >
            {tickLabels[i]}
          </div>
          <div
            style={{
              background: tick === 0 ? INK.muted : INK.line,
              display: "flex",
              height: 1,
              width: PLOT.width,
            }}
          />
        </div>
      ))}
      {rows.map((row, i) => (
        <div
          key={row.label}
          style={{
            alignItems: "center",
            display: "flex",
            flexDirection: "column",
            height: PLOT.height + 70,
            justifyContent: "flex-end",
            left: PLOT.left + band * i - 30,
            position: "absolute",
            top: PLOT.top - 34,
            width: band + 60,
          }}
        >
          {labeled.has(i) && (
            <div style={{ display: "flex", fontSize: 20, marginBottom: 4 }}>
              {labels[i]}
            </div>
          )}
          <div
            style={{
              background: INK.bar,
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
              display: "flex",
              height: Math.round(y(row.value)),
              width: BAR_WIDTH,
            }}
          />
          <div
            style={{
              color: INK.muted,
              display: "flex",
              fontSize: 18,
              height: 36,
              paddingTop: 8,
            }}
          >
            {row.label}
          </div>
        </div>
      ))}
      <div
        style={{
          bottom: 28,
          color: INK.muted,
          display: "flex",
          flexDirection: "column",
          fontSize: 19,
          left: 50,
          position: "absolute",
        }}
      >
        <div style={{ display: "flex" }}>{`データ: ${source}`}</div>
        <div style={{ color: INK.strong, display: "flex", marginTop: 4 }}>
          {credit}
        </div>
      </div>
    </div>,
    {
      ...chartSize,
      fonts: [{ name: "Noto Sans JP", data: font, weight: 700 as const }],
    }
  )
}
