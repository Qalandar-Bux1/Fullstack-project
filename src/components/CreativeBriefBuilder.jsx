import { useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { generateCreativeDirection } from "../utils/aiCreativeBrief";

const STEPS = [
  "Client Details",
  "Campaign Objective",
  "Creative Preferences",
  "Review & Submit",
];

const INITIAL_FORM = {
  clientName: "",
  industry: "",
  website: "",
  competitors: "",
  objective: "awareness",
  targetAudience: "",
  budget: "",
  tone: "Confident and optimistic",
  imageryStyle: "Cinematic lifestyle",
  colorDirection: "Bold contrast with brand-safe accents",
  dos: "Use benefit-led headlines and clear CTA",
  donts: "Avoid jargon and over-claiming",
};

function FieldLabel({ children }) {
  return <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">{children}</label>;
}

function Input({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/25 dark:border-slate-700 dark:bg-slate-800 ${className}`}
    />
  );
}

function Textarea({ className = "", ...props }) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/25 dark:border-slate-700 dark:bg-slate-800 ${className}`}
    />
  );
}

function CreativeBriefBuilder() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const printRef = useRef(null);

  const completion = useMemo(() => Math.round(((step + 1) / STEPS.length) * 100), [step]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validateStep = () => {
    if (step === 0) {
      return form.clientName && form.industry && form.website;
    }
    if (step === 1) {
      return form.objective && form.targetAudience && form.budget;
    }
    if (step === 2) {
      return form.tone && form.imageryStyle && form.colorDirection;
    }
    return true;
  };

  const nextStep = () => {
    if (!validateStep()) {
      setError("Please complete the required fields before continuing.");
      return;
    }
    setError("");
    setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  };

  const previousStep = () => {
    setError("");
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError("");
    try {
      const aiResult = await generateCreativeDirection(form);
      setResult(aiResult);
    } catch (submissionError) {
      setError(submissionError.message || "Failed to generate creative direction.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const exportPdf = async () => {
    if (!printRef.current) return;

    const canvas = await html2canvas(printRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${form.clientName || "campaign"}-creative-direction.pdf`);
  };

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/85">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-600 dark:text-cyan-300">
              Task 1.2
            </p>
            <h2 className="text-xl font-semibold">AI-Assisted Creative Brief Builder</h2>
          </div>
          <div className="w-full max-w-xs">
            <div className="mb-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Progress</span>
              <span>{completion}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-2 rounded-full bg-cyan-500 transition-all duration-300"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>
        </div>

        <ol className="mt-5 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((label, index) => (
            <li
              key={label}
              className={`rounded-lg border px-3 py-2 font-medium transition ${
                index === step
                  ? "border-cyan-400 bg-cyan-50 text-cyan-700 dark:border-cyan-500/50 dark:bg-cyan-500/15 dark:text-cyan-300"
                  : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400"
              }`}
            >
              {index + 1}. {label}
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {step === 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>Client Name *</FieldLabel>
              <Input value={form.clientName} onChange={(event) => updateField("clientName", event.target.value)} />
            </div>
            <div>
              <FieldLabel>Industry *</FieldLabel>
              <Input value={form.industry} onChange={(event) => updateField("industry", event.target.value)} />
            </div>
            <div>
              <FieldLabel>Website *</FieldLabel>
              <Input
                type="url"
                placeholder="https://example.com"
                value={form.website}
                onChange={(event) => updateField("website", event.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Key Competitors</FieldLabel>
              <Input
                placeholder="Competitor A, Competitor B"
                value={form.competitors}
                onChange={(event) => updateField("competitors", event.target.value)}
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>Campaign Objective *</FieldLabel>
              <select
                value={form.objective}
                onChange={(event) => updateField("objective", event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="awareness">Awareness</option>
                <option value="consideration">Consideration</option>
                <option value="conversion">Conversion</option>
              </select>
            </div>
            <div>
              <FieldLabel>Budget (USD) *</FieldLabel>
              <Input
                type="number"
                min="0"
                value={form.budget}
                onChange={(event) => updateField("budget", event.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <FieldLabel>Target Audience *</FieldLabel>
              <Textarea
                rows={4}
                value={form.targetAudience}
                onChange={(event) => updateField("targetAudience", event.target.value)}
                placeholder="Describe age, interests, geography, intent signals..."
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>Tone *</FieldLabel>
              <Input value={form.tone} onChange={(event) => updateField("tone", event.target.value)} />
            </div>
            <div>
              <FieldLabel>Imagery Style *</FieldLabel>
              <Input
                value={form.imageryStyle}
                onChange={(event) => updateField("imageryStyle", event.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Color Direction *</FieldLabel>
              <Input
                value={form.colorDirection}
                onChange={(event) => updateField("colorDirection", event.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Do's</FieldLabel>
              <Input value={form.dos} onChange={(event) => updateField("dos", event.target.value)} />
            </div>
            <div className="md:col-span-2">
              <FieldLabel>Don'ts</FieldLabel>
              <Textarea rows={3} value={form.donts} onChange={(event) => updateField("donts", event.target.value)} />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Review Campaign Brief</h3>
            <div className="grid gap-3 text-sm md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                <p className="text-xs uppercase tracking-wide text-slate-500">Client</p>
                <p className="mt-1 font-medium">{form.clientName}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                <p className="text-xs uppercase tracking-wide text-slate-500">Industry</p>
                <p className="mt-1 font-medium">{form.industry}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                <p className="text-xs uppercase tracking-wide text-slate-500">Objective</p>
                <p className="mt-1 font-medium capitalize">{form.objective}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                <p className="text-xs uppercase tracking-wide text-slate-500">Budget</p>
                <p className="mt-1 font-medium">${Number(form.budget || 0).toLocaleString("en-US")}</p>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-800/50">
              <p className="text-xs uppercase tracking-wide text-slate-500">Target Audience</p>
              <p className="mt-1">{form.targetAudience}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-900/30 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={previousStep}
            disabled={step === 0 || isSubmitting}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 dark:bg-cyan-500 dark:text-slate-900 dark:hover:bg-cyan-400"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {isSubmitting ? "Generating..." : "Generate Creative Direction"}
            </button>
          )}
        </div>
      </div>

      {result && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <CheckCircle2 size={14} /> AI Direction Ready
            </div>
            <button
              type="button"
              onClick={exportPdf}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              Export as PDF
            </button>
          </div>

          <article
            ref={printRef}
            className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-white"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Creative Direction Document</p>
            <h3 className="mt-2 text-2xl font-bold">{result.campaignTitle}</h3>
            <p className="mt-1 text-sm text-slate-600">Client: {form.clientName}</p>

            <section className="mt-6">
              <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">Headline Options</h4>
              <ul className="mt-2 list-decimal space-y-2 pl-5 text-sm">
                {(result.headlines || []).slice(0, 3).map((headline) => (
                  <li key={headline}>{headline}</li>
                ))}
              </ul>
            </section>

            <section className="mt-6">
              <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">Tone Of Voice Guide</h4>
              <p className="mt-2 text-sm leading-6">{result.toneOfVoiceGuide}</p>
            </section>

            <section className="mt-6">
              <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
                Recommended Channels + Budget Allocation
              </h4>
              <div className="mt-3 space-y-3">
                {(result.channels || []).map((channel) => (
                  <div key={channel.channel} className="rounded-xl border border-slate-200 p-3">
                    <div className="mb-2 flex items-center justify-between text-sm font-semibold">
                      <span>{channel.channel}</span>
                      <span>{channel.allocationPercent}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200">
                      <div
                        className="h-2 rounded-full bg-cyan-500"
                        style={{ width: `${Math.min(channel.allocationPercent || 0, 100)}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{channel.rationale}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-6">
              <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
                Key Visual Direction
              </h4>
              <p className="mt-2 text-sm leading-6">{result.keyVisualDirection}</p>
            </section>
          </article>
        </section>
      )}
    </section>
  );
}

export default CreativeBriefBuilder;
