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

  it('renders the second part about the abelian group and final point set', () => {
    const { container } = render(<App />);
    const groupHeading = screen.getByRole('heading', { name: 'От точек к группе' });
    const groupSection = groupHeading.closest('section') as HTMLElement;
    const texAnnotations = Array.from(
      container.querySelectorAll('annotation[encoding="application/x-tex"]')
    ).map((node) => node.textContent ?? '');

    expect(groupHeading).toHaveClass('part-title');
    expect(groupSection).toHaveClass('full-width-section');
    expect(groupSection.closest('.lesson-grid')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Что такое группа' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Группа на эллиптической кривой' })).toBeInTheDocument();
    expect(groupSection).toHaveTextContent(/множество/i);
    expect(groupSection).toHaveTextContent(/Элементы группы - точки эллиптической кривой/i);
    expect(groupSection).toHaveTextContent(/бесконечно удаленная точка/i);
    expect(texAnnotations.some((text) => text.includes('(a + b) + c = a + (b + c)'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('a + b = b + a'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('P + Q + R = 0'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('E(\\mathbb{R})'))).toBe(true);
  });
});
