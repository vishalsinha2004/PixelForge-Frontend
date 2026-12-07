import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ImportZipModal } from '../src/components/dashboard/ImportZipModal';

describe('ImportZipModal', () => {
  it('does not render when closed', () => {
    const { container } = render(
      <ImportZipModal open={false} onClose={vi.fn()} onImported={vi.fn()} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders dropzone and disables submit until a ZIP file is selected', () => {
    render(
      <ImportZipModal open={true} onClose={vi.fn()} onImported={vi.fn()} />
    );

    expect(screen.getByText(/import html\/css\/js zip/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /import project/i })
    ).toBeDisabled();
  });
});