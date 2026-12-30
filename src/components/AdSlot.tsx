interface AdSlotProps {
  slotId: string;
  label: string;
  format?: 'banner' | 'rectangle' | 'inline';
  className?: string;
}

export function AdSlot({ slotId, label, format = 'banner', className = '' }: AdSlotProps) {
  const heightClass =
    format === 'rectangle'
      ? 'min-h-[120px] md:min-h-[160px]'
      : format === 'inline'
        ? 'min-h-[82px]'
        : 'min-h-[90px]';

  return (
    <aside
      data-ad-slot="true"
      aria-label={label}
      className={`ad-slot no-print rounded-xl border border-dashed border-[#DFD9CE] bg-[#F5F2EC]/70 px-4 py-3 text-center ${heightClass} flex flex-col items-center justify-center ${className}`}
    >
      <span className="text-[10px] font-medium tracking-widest uppercase text-slate-400">
        {label}
      </span>
      {/* Non-intrusive AdSense responsive container (ca-pub-9048615701580913) */}
      <ins
        className="adsbygoogle block w-full"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-9048615701580913"
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
