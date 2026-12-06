/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import SettledRankProgress from '@/components/app/predictions/SettledRankProgress';

describe('SettledRankProgress', () => {
  afterEach(cleanup);

  it('fills one square per settled call under the minimum', () => {
    render(<SettledRankProgress settledCount={3} />);
    const progress = screen.getByRole('img', {
      name: '3 of 5 settled',
    });
    expect(progress.querySelectorAll('[data-filled="true"]')).toHaveLength(3);
    expect(progress.querySelectorAll('[data-filled="false"]')).toHaveLength(2);
  });

  it('hides once five calls are settled in the window', () => {
    render(<SettledRankProgress settledCount={5} />);
    expect(screen.queryByRole('img')).toBeNull();
  });
});
