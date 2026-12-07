'use client';

import { useState } from 'react';
import NetworkCollapsibleHeader from '@/components/app/layout/NetworkCollapsibleHeader';
import NetworkContent from '@/components/app/layout/NetworkContent';
import { OUR_NETWORK_SECTION_LABEL } from '@/constants/networkPreview';
import { getNetworkSectionClassName } from '@/lib/network/networkPlacement';

export default function NetworkCollapsible() {
  const [expanded, setExpanded] = useState(false);

  const toggleExpanded = () => setExpanded((open) => !open);

  return (
    <section className={getNetworkSectionClassName()} aria-label={OUR_NETWORK_SECTION_LABEL}>
      <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
        <NetworkCollapsibleHeader expanded={expanded} onToggle={toggleExpanded} />
        {expanded ? (
          <div className="px-4 pb-4 pt-3">
            <NetworkContent />
          </div>
        ) : null}
      </div>
    </section>
  );
}
