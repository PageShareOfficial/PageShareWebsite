'use client';

import FundingCongratulationsSlider from '@/components/app/layout/FundingCongratulationsSlider';
import { ArrowRight } from '@/constants/icons';
import { NETWORK_ROWS, type CornerAnalystRow } from '@/constants/networkPreview';

interface CornerAnalystRowProps {
  row: CornerAnalystRow;
}

function CornerAnalystRowView({ row }: CornerAnalystRowProps) {
  const matched = row.investorName !== null;
  const label = matched ? `${row.investorName} connected to ${row.analystName}` : row.analystName;

  return (
    <li
      className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2"
      aria-label={label}
    >
      <span className="truncate text-sm font-medium text-emerald-300">{row.investorName}</span>
      {matched ? (
        <ArrowRight className="h-6 w-6 shrink-0 text-gray-400" aria-hidden />
      ) : (
        <span className="h-6 w-6 shrink-0" aria-hidden />
      )}
      <span className="truncate text-right text-sm font-medium text-blue-300">
        {row.analystName}
      </span>
    </li>
  );
}

export default function NetworkContent() {
  return (
    <div>
      <FundingCongratulationsSlider />
      <ul className="mt-4 space-y-3">
        {NETWORK_ROWS.map((row) => (
          <CornerAnalystRowView key={row.id} row={row} />
        ))}
      </ul>
    </div>
  );
}
