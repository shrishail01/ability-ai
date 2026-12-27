export interface ProductWorkflowStep {
  code: string;
  label: string;
  detail: string;
}

const WORKFLOW_BY_SLUG: Record<string, ProductWorkflowStep[]> = {
  ascend: [
    { code: "01", label: "Baseline Clarity", detail: "Identify current skill level & target track" },
    { code: "02", label: "Guided Modules", detail: "Follow structured applied learning milestones" },
    { code: "03", label: "Project Checkpoints", detail: "Build & validate real technical deliverables" },
    { code: "04", label: "Verified Mastery", detail: "Track completed skills for real opportunities" },
  ],
  gurushakti: [
    { code: "01", label: "Topic Structuring", detail: "Organise syllabus modules & lab goals" },
    { code: "02", label: "Teaching Aids", detail: "Generate practical examples & exercises" },
    { code: "03", label: "Classroom Delivery", detail: "Guide active hands-on student builds" },
    { code: "04", label: "Mentor Focus", detail: "Free faculty time for direct student guidance" },
  ],
  clinicdoot: [
    { code: "01", label: "Patient Inquiry", detail: "Capture walk-in, phone & digital booking requests" },
    { code: "02", label: "Desk Coordination", detail: "Organise doctor slots & visit queues cleanly" },
    { code: "03", label: "Timely Follow-Ups", detail: "Automate reminders & post-visit check-ins" },
    { code: "04", label: "Clinic Reliability", detail: "Keep front-desk records structured daily" },
  ],
  tapbill: [
    { code: "01", label: "Quick Item Entry", detail: "Select products or services in seconds" },
    { code: "02", label: "Instant Calculation", detail: "Apply quantities, rates & clean totals" },
    { code: "03", label: "Receipt Output", detail: "Generate clean digital or printable bills" },
    { code: "04", label: "Daily Summary", detail: "Keep transaction history uncluttered" },
  ],
  "ai-calling-agent": [
    { code: "01", label: "Inbound / Outbound", detail: "Answer routine queries & confirmation calls" },
    { code: "02", label: "Context Dialogue", detail: "Respond using configured business rules" },
    { code: "03", label: "Structured Log", detail: "Capture intent, details & callback notes" },
    { code: "04", label: "Human Handoff", detail: "Escalate nuanced conversations cleanly" },
  ],
  "ai-automations": [
    { code: "01", label: "Event Trigger", detail: "Watch incoming forms, messages or webhooks" },
    { code: "02", label: "AI Triage", detail: "Classify, extract & summarise key payloads" },
    { code: "03", label: "System Sync", detail: "Update CRM, sheets & notifications automatically" },
    { code: "04", label: "Verified Execution", detail: "Retain logs & human review checkpoints" },
  ],
};

export function getProductWorkflowSteps(
  slug: string,
  features: string[] = [],
): ProductWorkflowStep[] {
  if (WORKFLOW_BY_SLUG[slug]) return WORKFLOW_BY_SLUG[slug];
  if (features.length > 0) {
    return features.slice(0, 4).map((f, idx) => ({
      code: `0${idx + 1}`,
      label: `Stage 0${idx + 1}`,
      detail: f,
    }));
  }
  return [
    { code: "01", label: "Input", detail: "Capture structured workflow requirements" },
    { code: "02", label: "Processing", detail: "Execute core product logic reliably" },
    { code: "03", label: "Integration", detail: "Connect cleanly with team tools" },
    { code: "04", label: "Outcome", detail: "Deliver measurable operational clarity" },
  ];
}
