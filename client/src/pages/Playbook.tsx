import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

const playbook = [
  { tier: "Workflow Diagnostic", price: "$149", outreach: "I help clinic owners identify one operational bottleneck that is costing time each week. The Workflow Diagnostic maps the handoffs, identifies the top three friction points, and leaves you with a one-page implementation plan.", questions: ["Where does the team repeat the same manual step?", "Which handoff creates the most follow-up work?", "What would make next week measurably easier?"], checklist: ["Confirm operational-only scope", "Map current workflow", "Identify bottleneck and success metric", "Deliver one-page action plan"] },
  { tier: "Automation Sprint", price: "$750", outreach: "Once the diagnostic identifies a clear win, I build one bounded operational workflow prototype with setup notes and a handoff. No patient data is required for the initial prototype.", questions: ["Can the workflow be tested with synthetic or redacted data?", "Who owns the handoff after delivery?", "What is the smallest useful outcome in two weeks?"], checklist: ["Write acceptance criteria", "Build one bounded prototype", "Run operational test", "Deliver setup notes and handoff"] },
  { tier: "Retainer", price: "$250/mo", outreach: "The retainer is for measured improvements after a successful Sprint, not for undefined open-ended support.", questions: ["What recurring improvement is worth keeping?", "What result will be reviewed monthly?", "What is out of scope?"], checklist: ["Review last metric", "Prioritize one improvement", "Log delivery cost", "Record next-month decision"] },
];

export default function Playbook() {
  const { user, loading } = useAuth(); const [, setLocation] = useLocation();
  useEffect(() => { if (!loading && user && user.role !== "admin") setLocation("/"); }, [loading,user,setLocation]);
  if (loading || !user || user.role !== "admin") return <div className="grid min-h-screen place-items-center bg-[#f6f5f1]"><Loader2 className="animate-spin text-teal-700"/></div>;
  return <DashboardLayout><div className="mx-auto max-w-6xl space-y-7 pb-12"><section className="rounded-[2rem] bg-[#f1ede4] p-8"><p className="text-xs font-bold uppercase tracking-[.22em] text-teal-700">Owner-only playbook</p><h1 className="mt-2 font-serif text-4xl">A clear sale is a clear delivery.</h1><p className="mt-3 max-w-2xl text-muted-foreground">Use these as starting scripts. Keep claims truthful, use operational context only, and never request patient information.</p></section><div className="grid gap-5 lg:grid-cols-3">{playbook.map(item=><Card key={item.tier} className="border-0 shadow-sm"><CardHeader><div className="flex items-start justify-between gap-3"><CardTitle className="font-serif text-2xl">{item.tier}</CardTitle><Badge className="bg-teal-700">{item.price}</Badge></div></CardHeader><CardContent className="space-y-6 text-sm"><section><h2 className="font-semibold uppercase tracking-wide text-xs text-teal-700">Outreach</h2><p className="mt-2 leading-6 text-muted-foreground">{item.outreach}</p></section><section><h2 className="font-semibold uppercase tracking-wide text-xs text-teal-700">Qualification</h2><ol className="mt-2 space-y-2 text-muted-foreground">{item.questions.map((question,index)=><li key={question}>{index+1}. {question}</li>)}</ol></section><section><h2 className="font-semibold uppercase tracking-wide text-xs text-teal-700">Fulfillment checklist</h2><ul className="mt-2 space-y-2 text-muted-foreground">{item.checklist.map(step=><li key={step}>□ {step}</li>)}</ul></section></CardContent></Card>)}</div></div></DashboardLayout>;
}
