'use client';

import { useState } from 'react';
import NetworkStatsCards from '@/components/app/layout/NetworkStatsCards';
import NetworkStatsCollapsibleHeader from '@/components/app/layout/NetworkStatsCollapsibleHeader';
import { useNetworkStats } from '@/hooks/network/useNetworkStats';
import { getNetworkStatsSectionClassName } from '@/lib/network/networkStatsPlacement';

export default function NetworkStatsCollapsible() {
  const [expanded, setExpanded] = useState(false);
  const { stats, loading } = useNetworkStats({ enabled: expanded });

  const toggleExpanded = () => setExpanded((open) => !open);

  return (
    <section className={getNetworkStatsSectionClassName()} aria-label="Our Network stats">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
        <NetworkStatsCollapsibleHeader expanded={expanded} onToggle={toggleExpanded} />
        {expanded ? (
          <div className="p-3">
            <NetworkStatsCards stats={stats} loading={loading} rowOnTablet />
          </div>
        ) : null}
      </div>
    </section>
  );
}
