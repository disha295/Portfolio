// Single source for every number on the site.
// source: "resume" = public/doc/DishaShetiya-Resume.pdf. Remove an entry here to remove it everywhere.
export const evidence = {
  reviewTime: { value: "~85%", label: "less RFP review time", source: "resume" },
  rfps: { value: "25+", label: "RFPs run through the pipeline", source: "resume" },
  wins: { value: "15+", label: "contract wins supported", source: "resume" },
  corpus: { value: "1.3M", label: "procurement records in the research corpus", source: "resume" },
  classes: { value: "54", label: "construction object classes detected", source: "resume" },
  map: { value: "0.45", label: "mAP@0.5 on site detection", source: "resume" },
  slam: { value: "15 FPS", label: "live 3D mapping on a Jetson Nano", source: "resume" },
  rfi: { value: "3–4 days → under 1 hour", label: "RFI turnaround", source: "resume" },
  hrQueries: { value: "150+", label: "monthly HR queries targeted", source: "resume" },
};
