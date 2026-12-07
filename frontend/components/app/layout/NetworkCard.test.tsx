/**
 * @vitest-environment jsdom
 */
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import NetworkCard from '@/components/app/layout/NetworkCard';
import NetworkContent from '@/components/app/layout/NetworkContent';
import {
  FUNDING_CONGRATULATIONS,
  FUNDING_SLIDER_INTERVAL_MS,
  NETWORK_ROWS,
} from '@/constants/networkPreview';

function fundingMessage(index: number): string {
  const message = FUNDING_CONGRATULATIONS[index];
  if (!message) {
    throw new Error(`Missing funding message at index ${index}`);
  }
  return message;
}

describe('NetworkContent', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('shows five analysts and matches only the second and third', () => {
    const { container } = render(<NetworkContent />);
    expect(screen.queryByText('Preview')).toBeNull();
    expect(screen.queryByText('Investor')).toBeNull();
    expect(screen.queryByText('Analyst')).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();

    for (const row of NETWORK_ROWS) {
      expect(screen.getByText(row.analystName)).toBeTruthy();
    }
    expect(screen.getByText('Yselle Dravenn')).toBeTruthy();
    expect(screen.getByText('Holmric Quorren')).toBeTruthy();
    expect(container.querySelectorAll('svg')).toHaveLength(2);
    expect(screen.getByText(fundingMessage(0))).toBeTruthy();

    const copy = container.textContent ?? '';
    expect(copy).not.toMatch(/\$|\bcapital\b|\bticket\b/i);
  });

  it('gives the desktop rail its own frame around the same content', () => {
    const { container } = render(<NetworkCard />);
    expect(container.firstElementChild?.className).toContain('border');
    expect(screen.getByText(NETWORK_ROWS[0]?.analystName ?? '')).toBeTruthy();
  });

  it('slides to the next funding congratulations after the interval', () => {
    vi.useFakeTimers();
    render(<NetworkContent />);
    expect(screen.getByText(fundingMessage(0)).dataset.active).toBe('true');

    act(() => {
      vi.advanceTimersByTime(FUNDING_SLIDER_INTERVAL_MS);
    });

    expect(screen.getByText(fundingMessage(1)).dataset.active).toBe('true');
  });
});
