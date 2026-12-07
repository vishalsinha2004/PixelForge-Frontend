import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LivePreview } from '../src/components/preview/LivePreview';

describe('LivePreview security & viewport controls', () => {
  it('renders an isolated iframe without allow-same-origin', () => {
    render(
      <LivePreview
        html="<!DOCTYPE html><html><head></head><body><h1>Test</h1></body></html>"
        css="body { margin: 0; }"
        js=""
        title="Demo Preview"
      />
    );

    const iframe = screen.getByTitle('Demo Preview');
    expect(iframe).toHaveAttribute('sandbox', 'allow-scripts');
    expect(iframe.getAttribute('sandbox')).not.toContain('allow-same-origin');
    expect(iframe).toHaveAttribute('referrerpolicy', 'no-referrer');
  });

  it('switches between desktop, tablet, and mobile viewport widths', () => {
    render(
      <LivePreview
        html="<!DOCTYPE html><html><head></head><body></body></html>"
        css=""
        js=""
        title="Viewport Test"
      />
    );

    const iframe = screen.getByTitle('Viewport Test');
    expect(iframe).toHaveStyle({ width: '100%' });

    fireEvent.click(screen.getByLabelText('Tablet viewport'));
    expect(iframe).toHaveStyle({ width: '768px' });

    fireEvent.click(screen.getByLabelText('Mobile viewport'));
    expect(iframe).toHaveStyle({ width: '375px' });
  });
});