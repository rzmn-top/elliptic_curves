import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('updates the rendered formula and curve path when parameters change', () => {
    const { container } = render(<App />);
    const formula = screen.getByLabelText(/Текущая формула/i);
    const aControl = screen.getByLabelText('a');
    const firstPath = container.querySelector('[data-testid="curve-segment"]')?.getAttribute('d');

    expect(aControl).toHaveAttribute('type', 'range');

    fireEvent.change(aControl, { target: { value: '2' } });

    expect(formula).toHaveAttribute('aria-label', 'Текущая формула: y^2 = x^3 + 2x + 1');
    expect(screen.getByLabelText('Значение a')).toHaveTextContent('2');

    const updatedPath = container.querySelector('[data-testid="curve-segment"]')?.getAttribute('d');
    expect(updatedPath).not.toEqual(firstPath);
  });

  it('shows a warning for singular curves', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('a'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('b'), { target: { value: '0' } });

    expect(screen.getByRole('alert')).toHaveTextContent(/сингулярная кривая/i);
  });

  it('renders TeX formulas through KaTeX', () => {
    const { container } = render(<App />);

    expect(container.querySelectorAll('.katex').length).toBeGreaterThan(0);
    expect(container.querySelector('.katex-mathml')).toBeInTheDocument();
  });
});
