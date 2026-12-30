import type { FAQItem } from '../types/baking';

interface QuickAnswerBoxProps {
  label: string;
  text: string;
}

export function QuickAnswerBox({ label, text }: QuickAnswerBoxProps) {
  return (
    <section
      aria-label={label}
      className="embed-hide mt-4 mb-8 rounded-xl border border-amber-200/80 bg-amber-50/55 px-5 py-4"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-amber-800 mb-1.5">
        {label}
      </p>
      <p className="text-[15px] leading-relaxed text-slate-800 max-w-3xl">{text}</p>
    </section>
  );
}

interface FaqSectionProps {
  heading: string;
  faqs: FAQItem[];
}

export function FaqSection({ heading, faqs }: FaqSectionProps) {
  return (
    <section className="no-print embed-hide mt-12 border-t border-[#E5E0D8] pt-10">
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 mb-6">{heading}</h2>
      <div className="divide-y divide-[#E5E0D8] rounded-xl border border-[#E5E0D8] bg-white">
        {faqs.map((faq, idx) => (
          <div key={idx} className="p-5 sm:p-6">
            <h3 className="font-sans text-base font-semibold text-slate-900 mb-2">
              {faq.question}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 max-w-3xl">{faq.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
