import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

function getAdditionSvg(container: HTMLElement): SVGSVGElement {
  return container.querySelector('svg[aria-labelledby="addition-plot-title addition-plot-description"]') as SVGSVGElement;
}

function mockAdditionSvgBounds(svg: SVGSVGElement) {
  svg.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 760,
      bottom: 500,
      width: 760,
      height: 500,
      toJSON: () => ''
    }) as DOMRect;
}

function dragPoint(svg: SVGSVGElement, from: { x: number; y: number }, to: { x: number; y: number }) {
  fireEvent.pointerDown(svg, { clientX: from.x, clientY: from.y, pointerId: 1 });
  fireEvent.pointerMove(svg, { clientX: to.x, clientY: to.y, pointerId: 1 });
  fireEvent.pointerUp(svg, { clientX: to.x, clientY: to.y, pointerId: 1 });
}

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

  it('renders the smoothness definition', () => {
    render(<App />);

    expect(screen.getByText(/Гладкая кривая - это кривая без особых точек/i)).toBeInTheDocument();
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

  it('renders the third part about scalar multiplication and discrete logarithms', () => {
    const { container } = render(<App />);
    const scalarHeading = screen.getByRole('heading', { name: 'Скалярное умножение' });
    const scalarSection = scalarHeading.closest('section') as HTMLElement;
    const texAnnotations = Array.from(
      container.querySelectorAll('annotation[encoding="application/x-tex"]')
    ).map((node) => node.textContent ?? '');

    expect(scalarHeading).toHaveClass('part-title');
    expect(scalarSection).toHaveClass('full-width-section');
    expect(scalarSection.closest('.lesson-grid')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Double-and-add' })).toBeInTheDocument();
    expect(scalarSection).toHaveTextContent(/двоичном виде/i);
    expect(scalarSection).toHaveTextContent(/повторное удвоение/i);
    expect(scalarSection).toHaveTextContent(/двоичной записи скаляра стоит/i);
    expect(scalarSection).toHaveTextContent(/Прямая операция/i);
    expect(scalarSection).toHaveTextContent(/дешевая/i);
    expect(scalarSection).toHaveTextContent(/Обратная операция/i);
    expect(scalarSection).toHaveTextContent(/задачей дискретного логарифма/i);
    expect(scalarSection).toHaveTextContent(/корректно выбранных кривых/i);
    expect(scalarSection).toHaveTextContent(/вычислительно трудной/i);
    expect(scalarSection).toHaveTextContent(/разрыв сложности/i);
    expect(scalarSection).toHaveTextContent(/восстановление скаляра/i);
    expect(scalarSection.querySelector('.scalar-takeaway')).toBeInTheDocument();
    expect(texAnnotations.some((text) => text.includes('13P = 8P + 4P + P'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('O(\\log n)'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('Q = nP'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('nP &= \\sum_{i=1}^{n} P'))).toBe(true);
  });

  it('renders the fourth part about curves over finite fields', () => {
    const { container } = render(<App />);
    const finiteFieldHeading = screen.getByRole('heading', { name: 'Кривые над конечными полями' });
    const finiteFieldSection = finiteFieldHeading.closest('section') as HTMLElement;
    const texAnnotations = Array.from(
      container.querySelectorAll('annotation[encoding="application/x-tex"]')
    ).map((node) => node.textContent ?? '');

    expect(finiteFieldHeading).toHaveClass('part-title');
    expect(finiteFieldSection).toHaveClass('full-width-section');
    expect(finiteFieldSection.closest('.lesson-grid')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Зачем менять числовую систему' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Остатки по модулю' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Почему это поле' })).toBeInTheDocument();
    expect(finiteFieldSection).toHaveTextContent(/остатков/i);
    expect(finiteFieldSection).toHaveTextContent(/простого p/i);
    expect(finiteFieldSection).toHaveTextContent(/обратный элемент/i);
    expect(finiteFieldSection).toHaveTextContent(/floating-point/i);
    expect(finiteFieldSection).toHaveTextContent(/ошибки precision/i);
    expect(finiteFieldSection).toHaveTextContent(/точный целочисленный результат/i);
    expect(finiteFieldSection).toHaveTextContent(/конечную сетку точек/i);
    expect(finiteFieldSection).toHaveTextContent(/четырех простых модулей/i);
    expect(container.querySelector('.finite-field-readout')).not.toBeInTheDocument();
    expect(container.querySelectorAll('[data-testid="finite-field-grid"]')).toHaveLength(4);
    expect(container.querySelectorAll('[data-testid="finite-field-point"]')).toHaveLength(709);
    expect(container.querySelectorAll('[data-testid="finite-field-point"][data-field-p="19"]')).toHaveLength(23);
    expect(container.querySelectorAll('[data-testid="finite-field-point"][data-field-p="97"]')).toHaveLength(81);
    expect(container.querySelectorAll('[data-testid="finite-field-point"][data-field-p="127"]')).toHaveLength(132);
    expect(container.querySelectorAll('[data-testid="finite-field-point"][data-field-p="487"]')).toHaveLength(473);
    expect(container.querySelectorAll('.finite-field-symmetry-line')).toHaveLength(11);
    expect(container.querySelectorAll('.finite-field-symmetry-line[data-field-p="19"]')).toHaveLength(11);
    expect(screen.getByRole('heading', { name: 'Сложение на конечной сетке' })).toBeInTheDocument();
    expect(finiteFieldSection).toHaveTextContent(/одна и та же модульная прямая/i);
    expect(finiteFieldSection).toHaveTextContent(/\(16, 20\)/i);
    expect(finiteFieldSection).toHaveTextContent(/\(41, 120\)/i);
    expect(finiteFieldSection).toHaveTextContent(/\(86, 46\)/i);
    expect(finiteFieldSection).toHaveTextContent(/\(86, 81\)/i);
    expect(screen.getByTestId('finite-field-addition-grid')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-testid="finite-field-addition-point"]')).toHaveLength(110);
    expect(container.querySelectorAll('[data-testid="finite-field-addition-line-segment"]').length).toBeGreaterThan(1);
    expect(screen.getByTestId('finite-field-addition-reflection')).toBeInTheDocument();
    expect(texAnnotations.some((text) => text.includes('\\mathbb{F}_p'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('(9 + 7) \\bmod 11 &= 5'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('x / y &= x \\cdot y^{-1}'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('E(\\mathbb{F}_p)'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('4a^3 + 27b^2 \\not\\equiv 0 \\pmod p'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('p \\in \\{19, 97, 127, 487\\}'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('P + Q = R'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('m &= (y_Q - y_P)(x_Q - x_P)^{-1} \\pmod p'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('y^2 \\equiv x^3 - x + 3 \\pmod{127}'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('y \\equiv mx + c \\pmod{127}'))).toBe(true);
  });

  it('renders the fifth part about subgroups and base points', () => {
    const { container } = render(<App />);
    const subgroupHeading = screen.getByRole('heading', { name: 'Подгруппы и базовая точка' });
    const subgroupSection = subgroupHeading.closest('section') as HTMLElement;
    const texAnnotations = Array.from(
      container.querySelectorAll('annotation[encoding="application/x-tex"]')
    ).map((node) => node.textContent ?? '');

    expect(subgroupHeading).toHaveClass('part-title');
    expect(subgroupSection).toHaveClass('full-width-section');
    expect(subgroupSection.closest('.lesson-grid')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Кратные точки и циклическая подгруппа' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Порядок точки' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Теорема Лагранжа' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Поиск базовой точки' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Простой порядок кривой' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Дискретный логарифм' })).toBeInTheDocument();
    expect(subgroupSection).toHaveTextContent(/циклическая подгруппа/i);
    expect(subgroupSection).toHaveTextContent(/не было бы замкнуто/i);
    expect(subgroupSection).toHaveTextContent(/обратный элемент для каждой точки/i);
    expect(subgroupSection).toHaveTextContent(/минимальное положительное число/i);
    expect(subgroupSection).toHaveTextContent(/Теорема Лагранжа/i);
    expect(subgroupSection).toHaveTextContent(/кофактором/i);
    expect(subgroupSection).toHaveTextContent(/семейства кривых с большим простым/i);
    expect(subgroupSection).toHaveTextContent(/маленьким/i);
    expect(subgroupSection).toHaveTextContent(/базовую точку/i);
    expect(subgroupSection).toHaveTextContent(/дискретным логарифмом/i);
    expect(subgroupSection).toHaveTextContent(/смежными классами/i);
    expect(subgroupSection).toHaveTextContent(/маленькие подгруппы/i);
    expect(subgroupSection).toHaveTextContent(/cofactor clearing/i);
    expect(subgroupSection).toHaveTextContent(/остатки закрытого ключа/i);
    expect(subgroupSection).toHaveTextContent(/Про закрытый ключ будет сказано позже/i);
    expect(texAnnotations.some((text) => text.includes('kP = (k \\bmod 5)P'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('nP + mP = (n + m)P'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('h = N / n'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('n(hP)=0'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('N=m|H|'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('G\\ne0'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('Q = kG'))).toBe(true);
  });

  it('renders the ECDH chapter with static shared-secret tables', () => {
    const { container } = render(<App />);
    const ecdhHeading = screen.getByRole('heading', { name: 'ECDH: общий секрет' });
    const ecdhSection = ecdhHeading.closest('section') as HTMLElement;
    const texAnnotations = Array.from(
      ecdhSection.querySelectorAll('annotation[encoding="application/x-tex"]')
    ).map((node) => node.textContent ?? '');

    expect(ecdhHeading).toHaveClass('part-title');
    expect(ecdhSection).toHaveClass('full-width-section');
    expect(ecdhSection.closest('.lesson-grid')).toBeNull();
    expect(ecdhSection).toHaveTextContent(/закрытый ключ/i);
    expect(ecdhSection).toHaveTextContent(/открытый ключ/i);
    expect(ecdhSection).toHaveTextContent(/общий секрет/i);
    expect(ecdhSection).toHaveTextContent(/KDF/i);
    expect(screen.getByRole('heading', { name: 'Закрытый и открытый ключ' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Статичный пример' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Вычисление общего секрета' })).toBeInTheDocument();
    expect(ecdhSection.querySelectorAll('[data-testid="ecdh-key-row"]')).toHaveLength(2);
    expect(ecdhSection.querySelectorAll('[data-testid="ecdh-secret-row"]')).toHaveLength(2);
    expect(ecdhSection).toHaveTextContent(/d_A=2/);
    expect(ecdhSection).toHaveTextContent(/Q_A=\(23,14\)/);
    expect(ecdhSection).toHaveTextContent(/d_B=5/);
    expect(ecdhSection).toHaveTextContent(/Q_B=\(23,23\)/);
    expect(ecdhSection).toHaveTextContent(/S=\(21,17\)/);
    expect(texAnnotations.some((text) => text.includes('Q_A=d_AG'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('Q_B=d_BG'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('d_AQ_B=d_BQ_A'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('d_AQ_B=d_A(d_BG)'))).toBe(true);
  });

  it('renders the ECDSA chapter with static signing and verification tables', () => {
    const { container } = render(<App />);
    const ecdsaHeading = screen.getByRole('heading', { name: 'ECDSA: цифровая подпись' });
    const ecdsaSection = ecdsaHeading.closest('section') as HTMLElement;
    const texAnnotations = Array.from(
      ecdsaSection.querySelectorAll('annotation[encoding="application/x-tex"]')
    ).map((node) => node.textContent ?? '');
    const signingRow = screen.getByTestId('ecdsa-signing-row');
    const verificationRow = screen.getByTestId('ecdsa-verification-row');

    expect(ecdsaHeading).toHaveClass('part-title');
    expect(ecdsaSection).toHaveClass('full-width-section');
    expect(ecdsaSection.closest('.lesson-grid')).toBeNull();
    expect(ecdsaSection).toHaveTextContent(/цифровая подпись/i);
    expect(ecdsaSection).toHaveTextContent(/закрытый ключ/i);
    expect(ecdsaSection).toHaveTextContent(/открытый ключ/i);
    expect(ecdsaSection).toHaveTextContent(/хеш сообщения/i);
    expect(ecdsaSection).toHaveTextContent(/nonce/i);
    expect(ecdsaSection).toHaveTextContent(/RFC 6979/i);
    expect(screen.getByRole('heading', { name: 'Входы подписи' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Создание подписи' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Проверка подписи' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Почему проверка сходится' })).toBeInTheDocument();
    expect(texAnnotations.some((text) => text.includes('R=kG=(x_R,y_R)'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('r=x_R \\bmod n'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('s=k^{-1}(z+rd)\\bmod n'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('w=s^{-1}\\bmod n'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('u_1=zw\\bmod n'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('u_2=rw\\bmod n'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('X=u_1G+u_2Q'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('X=s^{-1}zG+s^{-1}rQ'))).toBe(true);
    expect(signingRow).toHaveTextContent(/d=2/);
    expect(signingRow).toHaveTextContent(/Q=\(23,14\)/);
    expect(signingRow).toHaveTextContent(/z=4/);
    expect(signingRow).toHaveTextContent(/k=2/);
    expect(signingRow).toHaveTextContent(/r=2/);
    expect(signingRow).toHaveTextContent(/s=4/);
    expect(signingRow).toHaveTextContent(/\\sigma=\(2,4\)/);
    expect(verificationRow).toHaveTextContent(/u_1=1/);
    expect(verificationRow).toHaveTextContent(/u_2=4/);
    expect(verificationRow).toHaveTextContent(/X=\(23,14\)/);
    expect(verificationRow).toHaveTextContent(/v=2/);
  });

  it('renders the ECC and RSA comparison slide with attack costs and key sizes', () => {
    const { container } = render(<App />);
    const comparisonHeading = screen.getByRole('heading', {
      name: 'ECC и RSA: почему ключи ECC меньше'
    });
    const comparisonSection = comparisonHeading.closest('section') as HTMLElement;
    const texAnnotations = Array.from(
      comparisonSection.querySelectorAll('annotation[encoding="application/x-tex"]')
    ).map((node) => node.textContent ?? '');
    const keyRows = comparisonSection.querySelectorAll('[data-testid="rsa-ecc-key-size-row"]');

    expect(comparisonHeading).toHaveClass('part-title');
    expect(comparisonSection).toHaveClass('full-width-section');
    expect(comparisonSection.closest('.lesson-grid')).toBeNull();
    expect(screen.getByRole('heading', { name: 'RSA' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ECDSA / ECC' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Сравнение размеров ключей' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Вывод' })).toBeInTheDocument();
    expect(comparisonSection).toHaveTextContent(/разложить модуль/i);
    expect(comparisonSection).toHaveTextContent(/GNFS/i);
    expect(comparisonSection).toHaveTextContent(/дискретный логарифм/i);
    expect(comparisonSection).toHaveTextContent(/baby-step giant-step/i);
    expect(comparisonSection).toHaveTextContent(/Pollard rho/i);
    expect(comparisonSection).toHaveTextContent(/RSA-3072 примерно соответствует\s+ECC-256/i);
    expect(comparisonSection).toHaveTextContent(/не являются постквантовыми схемами/i);
    expect(keyRows).toHaveLength(5);
    expect(keyRows[0]).toHaveTextContent('1024');
    expect(keyRows[0]).toHaveTextContent('160');
    expect(keyRows[2]).toHaveTextContent('3072');
    expect(keyRows[2]).toHaveTextContent('256');
    expect(keyRows[4]).toHaveTextContent('15360');
    expect(keyRows[4]).toHaveTextContent('521');
    expect(texAnnotations.some((text) => text.includes('N=pq'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('O(\\sqrt{N})'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('\\exp\\left(O\\left((\\ln N)^{1/3}'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('Q=dG'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('O(n)'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('O(\\sqrt{n})'))).toBe(true);
  });

  it('renders the non-obvious cryptography questions from the shared dialog', () => {
    const { container } = render(<App />);
    const questionsHeading = screen.getByRole('heading', { name: 'Неочевидные вопросы для доклада' });
    const questionsSection = questionsHeading.closest('section') as HTMLElement;
    const ecdsaQuestion = screen.getByRole('heading', { name: 'Откуда берется r в ECDSA?' }).closest(
      'section'
    ) as HTMLElement;
    const texAnnotations = Array.from(
      questionsSection.querySelectorAll('annotation[encoding="application/x-tex"]')
    ).map((node) => node.textContent ?? '');

    expect(questionsHeading).toHaveClass('part-title');
    expect(questionsSection).toHaveClass('full-width-section');
    expect(questionsSection.closest('.lesson-grid')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Почему в ECDH секрет у Алисы и Боба одинаковый?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Откуда берется r в ECDSA?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Почему GNFS работает для RSA, но не переносится на ECC?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Как RSA отличается от ECC?' })).toBeInTheDocument();
    expect(questionsSection).toHaveTextContent(/ассоциативности/i);
    expect(questionsSection).toHaveTextContent(/KDF/i);
    expect(questionsSection).toHaveTextContent(/nonce/i);
    expect(ecdsaQuestion).toHaveTextContent(/главе «ECDSA: цифровая\s+подпись»/i);
    expect(ecdsaQuestion.querySelector('.formula-block')).not.toBeInTheDocument();
    expect(questionsSection).toHaveTextContent(/факторные базы/i);
    expect(questionsSection).toHaveTextContent(/гладкие числа/i);
    expect(questionsSection).toHaveTextContent(/не на факторизации/i);
    expect(container.querySelectorAll('.qa-block')).toHaveLength(4);
    expect(texAnnotations.some((text) => text.includes('d_AQ_B=d_BQ_A'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('d_A(d_BG)=(d_Ad_B)G'))).toBe(false);
    expect(texAnnotations.some((text) => text.includes('r=x_P \\bmod n'))).toBe(false);
    expect(texAnnotations.some((text) => text.includes('s=k^{-1}(z+rd_A)'))).toBe(false);
    expect(texAnnotations.some((text) => text.includes('ed \\equiv 1 \\pmod{\\varphi(N)}'))).toBe(true);
    expect(texAnnotations.some((text) => text.includes('Q=kG'))).toBe(true);
  });

  it('renders subgroup examples as compact tables without SVG visualizations', () => {
    const { container } = render(<App />);

    expect(screen.queryByTestId('cyclic-subgroup-grid')).not.toBeInTheDocument();
    expect(screen.queryByTestId('cyclic-subgroup-slider')).not.toBeInTheDocument();
    expect(screen.queryByTestId('base-point-search-grid')).not.toBeInTheDocument();

    const multiples = container.querySelectorAll('[data-testid="cyclic-subgroup-multiple-row"]');
    expect(multiples).toHaveLength(10);
    expect(multiples[0]).toHaveTextContent('0');
    expect(multiples[4]).toHaveTextContent('(3,91)');
    expect(multiples[5]).toHaveTextContent('0');
    expect(multiples[8]).toHaveTextContent('(80,87)');

    const attempts = container.querySelectorAll('[data-testid="base-point-attempt-row"]');
    const readout = container.querySelector('.base-point-readout') as HTMLElement;

    expect(readout).toHaveTextContent('N');
    expect(readout).toHaveTextContent('42');
    expect(readout).toHaveTextContent('n');
    expect(readout).toHaveTextContent('7');
    expect(readout).toHaveTextContent('h');
    expect(readout).toHaveTextContent('6');
    expect(attempts).toHaveLength(2);
    expect(attempts[0]).toHaveTextContent('P_1');
    expect(attempts[0]).toHaveTextContent('(3,8)');
    expect(attempts[0]).toHaveTextContent('0');
    expect(attempts[1]).toHaveTextContent('P_2');
    expect(attempts[1]).toHaveTextContent('(1,15)');
    expect(attempts[1]).toHaveTextContent('(2,3)');
  });

  it('renders the geometric addition explanation and switches demo modes', () => {
    const { container } = render(<App />);
    const texAnnotations = () =>
      Array.from(container.querySelectorAll('annotation[encoding="application/x-tex"]')).map(
        (node) => node.textContent ?? ''
      );

    expect(screen.queryByText(/Дальше определим сложение геометрически/i)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Геометрическое сложение' })).toBeInTheDocument();
    expect(screen.getByText(/У кубического уравнения не больше трех корней/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'От геометрии к алгебре' })).toBeInTheDocument();
    expect(screen.getByText(/превращается в список операций над координатами/i)).toBeInTheDocument();
    expect(screen.getByText(/сложению, вычитанию, умножению, делению/i)).toBeInTheDocument();
    expect(container.querySelector('.formula-block.algebra-formulas')).toBeInTheDocument();
    expect(texAnnotations().some((text) => text.includes('P + Q = -S'))).toBe(true);
    expect(texAnnotations().some((text) => text.includes('2P = -S'))).toBe(true);
    expect(texAnnotations().some((text) => text.includes('P + (-P) = 0'))).toBe(true);
    expect(texAnnotations().some((text) => text.includes('\\frac{y_2 - y_1}{x_2 - x_1}'))).toBe(true);
    expect(texAnnotations().some((text) => text.includes('x_3 &= m^2 - x_1 - x_2'))).toBe(true);

    const tangentButton = screen.getByRole('button', { name: 'P = Q' });
    fireEvent.click(tangentButton);

    expect(tangentButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('addition-formula')).toHaveTextContent('2P = -S');

    const inverseButton = screen.getByRole('button', { name: 'P + (-P)' });
    fireEvent.click(inverseButton);

    expect(inverseButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('addition-formula')).toHaveTextContent('P + (-P) = 0');
    expect(screen.getByText('Результат').nextElementSibling).toHaveTextContent('0');
    expect(container.querySelector('.addition-selected-points')).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Активная точка для графика' })).not.toBeInTheDocument();
  });

  it('updates either point independently while dragging in the P + Q mode', () => {
    const { container } = render(<App />);
    const svg = getAdditionSvg(container);
    const initialResult = screen.getByTestId('addition-result').textContent;

    mockAdditionSvgBounds(svg);
    dragPoint(svg, { x: 548, y: 179 }, { x: 610, y: 140 });

    expect(screen.getByTestId('addition-result')).not.toHaveTextContent(initialResult ?? '');
    expect(screen.getByTestId('addition-formula')).toHaveTextContent('P + Q = -S');
    expect(screen.getByTestId('addition-point-p')).toBeInTheDocument();
    expect(screen.getByTestId('addition-point-q')).toBeInTheDocument();
  });

  it('keeps the dragged point on its original branch near y = 0', () => {
    const { container } = render(<App />);
    const svg = getAdditionSvg(container);

    mockAdditionSvgBounds(svg);
    dragPoint(svg, { x: 548, y: 179 }, { x: 610, y: 260 });

    const qCircle = screen.getByTestId('addition-point-q').querySelector('circle') as SVGCircleElement;

    expect(Number(qCircle.getAttribute('cy'))).toBeLessThan(242);
  });

  it('keeps P and Q equal while dragging in the P = Q mode', () => {
    const { container } = render(<App />);
    const svg = getAdditionSvg(container);

    mockAdditionSvgBounds(svg);
    fireEvent.click(screen.getByRole('button', { name: 'P = Q' }));
    dragPoint(svg, { x: 394, y: 179 }, { x: 470, y: 130 });

    expect(screen.getByTestId('addition-formula')).toHaveTextContent('2P = -S');
    expect(screen.getByTestId('addition-point-p')).toBeInTheDocument();
    expect(screen.queryByTestId('addition-point-q')).not.toBeInTheDocument();
  });

  it('keeps inverse points paired while dragging in the P + (-P) mode', () => {
    const { container } = render(<App />);
    const svg = getAdditionSvg(container);

    mockAdditionSvgBounds(svg);
    fireEvent.click(screen.getByRole('button', { name: 'P + (-P)' }));
    dragPoint(svg, { x: 394, y: 305 }, { x: 470, y: 320 });

    expect(screen.getByTestId('addition-formula')).toHaveTextContent('P + (-P) = 0');
    expect(screen.getByTestId('addition-result')).toHaveTextContent('0');
    expect(screen.getByTestId('addition-point-p')).toBeInTheDocument();
    expect(screen.getByTestId('addition-point-q')).toBeInTheDocument();
  });

  it('keeps the P = Q, y = 0 mode non-interactive', () => {
    const { container } = render(<App />);
    const svg = getAdditionSvg(container);

    mockAdditionSvgBounds(svg);
    fireEvent.click(screen.getByRole('button', { name: 'P = Q, y = 0' }));
    dragPoint(svg, { x: 190, y: 242 }, { x: 470, y: 130 });

    expect(screen.getByTestId('addition-formula')).toHaveTextContent('2P = 0');
    expect(screen.getByTestId('addition-result')).toHaveTextContent('0');
  });

  it('does not update the selected addition point from a plain SVG click', () => {
    const { container } = render(<App />);
    const svg = getAdditionSvg(container);
    const initialResult = screen.getByTestId('addition-result').textContent;

    mockAdditionSvgBounds(svg);

    fireEvent.click(svg, { clientX: 520, clientY: 140 });
    fireEvent.pointerDown(svg, { clientX: 548, clientY: 179, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 548, clientY: 179, pointerId: 1 });

    expect(screen.getByTestId('addition-result')).toHaveTextContent(initialResult ?? '');
  });
});
