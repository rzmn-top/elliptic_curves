import { useMemo, useState } from 'react';
import { BlockMath, InlineMath } from 'react-katex';
import { AdditionPlot } from './components/AdditionPlot';
import { CurvePlot } from './components/CurvePlot';
import { FiniteFieldAdditionPlot } from './components/FiniteFieldAdditionPlot';
import { FiniteFieldCurvePlot } from './components/FiniteFieldCurvePlot';
import {
  type CurveParams,
  getDiscriminantLikeValue,
  isSingular
} from './lib/ellipticCurve';

const PARAM_MIN = -10;
const PARAM_MAX = 10;

type ParameterSliderProps = {
  id: 'a' | 'b';
  label: string;
  value: number;
  onChange: (value: number) => void;
};

function clampParameter(value: number): number {
  return Math.min(PARAM_MAX, Math.max(PARAM_MIN, value));
}

function formatNumber(value: number): string {
  if (Object.is(value, -0)) {
    return '0';
  }

  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, '');
}

function formatSignedTerm(value: number, variable: string): string {
  if (Math.abs(value) < 1e-10) {
    return '';
  }

  const sign = value < 0 ? '-' : '+';
  const absoluteValue = Math.abs(value);
  const coefficient = Math.abs(absoluteValue - 1) < 1e-10 ? '' : formatNumber(absoluteValue);

  return `${sign} ${coefficient}${variable}`;
}

function formatSignedConstant(value: number): string {
  if (Math.abs(value) < 1e-10) {
    return '';
  }

  return `${value < 0 ? '-' : '+'} ${formatNumber(Math.abs(value))}`;
}

function createFormulaTex({ a, b }: CurveParams): string {
  return `y^2 = x^3 ${formatSignedTerm(a, 'x')} ${formatSignedConstant(b)}`.trim();
}

function ParameterSlider({ id, label, value, onChange }: ParameterSliderProps) {
  return (
    <div className="parameter-field">
      <div className="parameter-heading">
        <label htmlFor={`${id}-slider`}>{label}</label>
        <output htmlFor={`${id}-slider`} aria-label={`Значение ${label}`}>
          {formatNumber(value)}
        </output>
      </div>
      <input
        id={`${id}-slider`}
        name={id}
        type="range"
        min={PARAM_MIN}
        max={PARAM_MAX}
        step="0.1"
        value={value}
        onChange={(event) => {
          const nextValue = Number(event.currentTarget.value);

          if (Number.isFinite(nextValue)) {
            onChange(nextValue);
          }
        }}
      />
      <div className="slider-scale" aria-hidden="true">
        <span>{PARAM_MIN}</span>
        <span>0</span>
        <span>{PARAM_MAX}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [params, setParams] = useState<CurveParams>({ a: -1, b: 1 });
  const discriminantLikeValue = useMemo(() => getDiscriminantLikeValue(params), [params]);
  const singular = useMemo(() => isSingular(params), [params]);
  const currentFormula = useMemo(() => createFormulaTex(params), [params]);

  const updateParam = (name: keyof CurveParams, value: number) => {
    setParams((currentParams) => ({
      ...currentParams,
      [name]: clampParameter(value)
    }));
  };

  return (
    <main className="page-shell">
      <section className="lesson-grid" aria-labelledby="page-title">
        <article className="lesson-copy">
          <p className="section-kicker">ECC, шаг 1</p>
          <h1 className="part-title" id="page-title">Эллиптическая кривая над вещественными числами</h1>
          <p className="lead">
            В криптографии эллиптическая кривая начинается не с шифрования, а с
            геометрии: мы задаем множество точек на плоскости и позже превращаем
            его в алгебраическую группу.
          </p>

          <section className="text-section" aria-labelledby="definition-title">
            <h2 id="definition-title">Базовая форма</h2>
            <p>
              В короткой форме кривая над <InlineMath math="\mathbb{R}" /> задается
              уравнением:
            </p>
            <div className="formula-block">
              <BlockMath math="y^2 = x^3 + ax + b" />
            </div>
          </section>

          <section className="text-section" aria-labelledby="smoothness-title">
            <h2 id="smoothness-title">Условие гладкости</h2>
            <p>
              Гладкая кривая - это кривая без особых точек: в каждой ее точке
              есть корректно определенная касательная. Для эллиптической кривой
              исключают случаи, где появляется излом, обрыв или самопересечение.
              В этой форме условие записывается так:
            </p>
            <div className="formula-block">
              <BlockMath math="4a^3 + 27b^2 \ne 0" />
            </div>
          </section>

          <section className="text-section" aria-labelledby="symmetry-title">
            <h2 id="symmetry-title">Симметрия</h2>
            <p>
              Так как слева стоит <InlineMath math="y^2" />, каждая вещественная точка
              <InlineMath math="(x, y)" /> отражается в точку <InlineMath math="(x, -y)" />.
              Поэтому кривая симметрична относительно оси <InlineMath math="x" />.
            </p>
          </section>
        </article>

        <aside className="interactive-panel" aria-label="Интерактивная настройка кривой">
          <div className="panel-header">
            <div>
              <p className="panel-label">Параметры</p>
              <h2>Форма кривой</h2>
            </div>
            <p className="range-note">-10..10, шаг 0.1</p>
          </div>

          <div className="controls-row">
            <ParameterSlider
              id="a"
              label="a"
              value={params.a}
              onChange={(value) => updateParam('a', value)}
            />
            <ParameterSlider
              id="b"
              label="b"
              value={params.b}
              onChange={(value) => updateParam('b', value)}
            />
          </div>

          <div
            className="current-equation"
            aria-live="polite"
            aria-label={`Текущая формула: ${currentFormula}`}
          >
            <BlockMath math={currentFormula} />
          </div>

          <dl className="condition-readout">
            <div>
              <dt>Проверка</dt>
              <dd>
                <InlineMath math="4a^3 + 27b^2" /> = {formatNumber(discriminantLikeValue)}
              </dd>
            </div>
          </dl>

          {singular ? (
            <p className="singular-warning" role="alert">
              Сейчас это сингулярная кривая: условие гладкости нарушено.
            </p>
          ) : (
            <p className="smooth-state">Кривая гладкая для выбранных параметров.</p>
          )}

          <CurvePlot params={params} />
        </aside>
      </section>

      <section className="text-section full-width-section" aria-labelledby="group-title">
        <h2 className="part-title" id="group-title">От точек к группе</h2>
        <section className="article-subsection" aria-labelledby="group-definition-title">
          <h3 id="group-definition-title">Что такое группа</h3>
          <p>
            Группа - это множество <InlineMath math="G" /> и операция <InlineMath math="+" />,
            для которых выполняются несколько условий.
          </p>
          <ul className="axiom-list">
            <li>
              <strong>Замыкание:</strong> если <InlineMath math="a, b \in G" />, то{' '}
              <InlineMath math="a + b \in G" />.
            </li>
            <li>
              <strong>Ассоциативность:</strong>{' '}
              <InlineMath math="(a + b) + c = a + (b + c)" />.
            </li>
            <li>
              <strong>Нейтральный элемент:</strong>{' '}
              <InlineMath math="a + 0 = 0 + a = a" />.
            </li>
            <li>
              <strong>Обратный элемент:</strong> для каждого <InlineMath math="a" /> существует{' '}
              <InlineMath math="b" />, такой что <InlineMath math="a + b = 0" />.
            </li>
            <li>
              <strong>Коммутативность:</strong> <InlineMath math="a + b = b + a" />.
            </li>
          </ul>
        </section>

        <section className="article-subsection" aria-labelledby="curve-group-title">
          <h3 id="curve-group-title">Группа на эллиптической кривой</h3>
          <p>
            Для эллиптической кривой группу задаем так:
          </p>
          <ul className="axiom-list">
            <li>Элементы группы - точки эллиптической кривой.</li>
            <li>
              Нейтральный элемент - бесконечно удаленная точка <InlineMath math="0" />.
            </li>
            <li>
              Обратная к <InlineMath math="P = (x, y)" /> точка - это{' '}
              <InlineMath math="-P = (x, -y)" />.
            </li>
            <li>
              Если ненулевые точки <InlineMath math="P" />, <InlineMath math="Q" /> и{' '}
              <InlineMath math="R" /> лежат на одной прямой, то{' '}
              <InlineMath math="P + Q + R = 0" />.
            </li>
          </ul>
          <p>Итоговое множество:</p>

          <div className="formula-block">
            <BlockMath
              math="E(\mathbb{R}) = \{(x, y) \in \mathbb{R}^2 \mid y^2 = x^3 + ax + b\} \cup \{0\}"
            />
          </div>

          <section className="article-subsection" aria-labelledby="geometric-addition-title">
            <h3 id="geometric-addition-title">Геометрическое сложение</h3>
            <p>
              Сложение определяют через прямую, которая пересекает кривую.
              Полученную третью точку отражают относительно оси <InlineMath math="x" />.
            </p>

            <ul className="axiom-list">
              <li>
                <InlineMath math="P + 0 = P" /> и <InlineMath math="0 + P = P" />.
              </li>
              <li>
                Если <InlineMath math="Q = -P" />, то <InlineMath math="P + (-P) = 0" />.
              </li>
              <li>
                Если <InlineMath math="P \ne Q" />, прямая через <InlineMath math="P" /> и{' '}
                <InlineMath math="Q" /> пересекает кривую в точке <InlineMath math="S" />, и{' '}
                <InlineMath math="P + Q = -S" />.
              </li>
              <li>
                Если <InlineMath math="P = Q" /> и <InlineMath math="y_P \ne 0" />, используется
                касательная: <InlineMath math="2P = -S" />.
              </li>
              <li>
                Если <InlineMath math="P = Q" /> и <InlineMath math="y_P = 0" />, касательная
                вертикальна. Третьей конечной точки нет: ее роль играет{' '}
                бесконечно удаленная точка <InlineMath math="0" />, поэтому{' '}
                <InlineMath math="2P = 0" />.
              </li>
            </ul>

            <p>
              Четвертая точка на той же прямой не появляется. Если прямая не
              вертикальна, ее можно записать как <InlineMath math="y = mx + c" />.
              Подстановка в уравнение кривой дает кубическое уравнение по{' '}
              <InlineMath math="x" />:
            </p>
            <div className="formula-block">
              <BlockMath math="(mx + c)^2 = x^3 + ax + b" />
            </div>
            <p>
              У кубического уравнения не больше трех корней, если считать касание
              как повторное пересечение. Вертикальная прямая дает не больше двух
              конечных точек, а недостающая третья точка учитывается как{' '}
              <InlineMath math="0" />.
            </p>

            <AdditionPlot />

            <section className="article-subsection algebra-transition" aria-labelledby="algebra-transition-title">
              <h3 id="algebra-transition-title">От геометрии к алгебре</h3>
              <p>
                Геометрическое правило напрямую превращается в список
                операций над координатами: найти наклон прямой, вычислить
                третью точку пересечения и отразить ее.
              </p>
              <div className="formula-block algebra-formulas">
                <BlockMath
                  math={String.raw`\begin{aligned}
m &= \frac{y_2 - y_1}{x_2 - x_1}, && P \ne Q,\\
m &= \frac{3x_1^2 + a}{2y_1}, && P = Q,\\
x_3 &= m^2 - x_1 - x_2,\\
y_3 &= m(x_1 - x_3) - y_1.
\end{aligned}`}
                />
              </div>
              <p>
                Поэтому сложение точек сводится к сложению, вычитанию,
                умножению, делению и возведению в квадрат. Вертикальные случаи
                обрабатываются отдельно: <InlineMath math="P + (-P) = 0" /> и{' '}
                <InlineMath math="2P = 0" /> при <InlineMath math="y_P = 0" />.
              </p>
            </section>
          </section>
        </section>
      </section>

      <section className="text-section full-width-section" aria-labelledby="scalar-title">
        <h2 className="part-title" id="scalar-title">Скалярное умножение</h2>

        <section className="article-subsection" aria-labelledby="scalar-definition-title">
          <h3 id="scalar-definition-title">Повторение сложения</h3>
          <p>
            После того как на точках появилась операция сложения, можно складывать одну
            и ту же точку с самой собой. Для точки <InlineMath math="P" /> и целого
            числа <InlineMath math="n" /> запись <InlineMath math="nP = P + P + \dots + P" />{' '}
            означает повторное сложение точки <InlineMath math="P" />.
          </p>
          <div className="formula-block">
            <BlockMath
              math={String.raw`\begin{aligned}
0P &= 0,\\
1P &= P,\\
nP &= \sum_{i=1}^{n} P.
\end{aligned}`}
            />
          </div>
        </section>

        <section className="article-subsection" aria-labelledby="double-and-add-title">
          <h3 id="double-and-add-title">Double-and-add</h3>
          <p>
            Наивно складывать <InlineMath math="P" /> ровно <InlineMath math="n" /> раз
            не нужно. Скаляр представляют в двоичном виде, а затем используют
            повторное удвоение и сложение выбранных слагаемых.
          </p>
          <ul className="axiom-list">
            <li>Представляем скаляр в двоичном виде.</li>
            <li>
              Получаем <InlineMath math="2P" />, <InlineMath math="4P" />,{' '}
              <InlineMath math="8P" /> и следующие степени повторным удвоением.
            </li>
            <li>
              Складываем только те степени, где в двоичной записи скаляра стоит{' '}
              <InlineMath math="1" />.
            </li>
          </ul>
          <div className="formula-block">
            <BlockMath math="13 = 1101_2 \quad \Rightarrow \quad 13P = 8P + 4P + P" />
          </div>
        </section>

        <section className="article-subsection scalar-takeaway" aria-labelledby="scalar-takeaway-title">
          <h3 id="scalar-takeaway-title">Асимметрия вычислений</h3>
          <p>
            Прямая операция <InlineMath math="P, n \to Q = nP" /> дешевая:
            double-and-add выполняет ее за <InlineMath math="O(\log n)" />{' '}
            сложений и удвоений.
          </p>
          <p>
            Обратная операция <InlineMath math="P, Q \to n" /> называется задачей
            дискретного логарифма и для корректно выбранных кривых и параметров
            считается вычислительно трудной. Криптографическая ценность
            эллиптических кривых опирается именно на этот разрыв сложности:
            скалярное умножение эффективно вычисляется, а восстановление скаляра
            по <InlineMath math="P" /> и <InlineMath math="Q" /> - нет.
          </p>
        </section>
      </section>

      <section className="text-section full-width-section" aria-labelledby="finite-field-title">
        <h2 className="part-title" id="finite-field-title">Кривые над конечными полями</h2>

        <section className="article-subsection" aria-labelledby="number-system-title">
          <h3 id="number-system-title">Зачем менять числовую систему</h3>
          <p>
            Вещественная кривая была геометрической моделью: на ней удобно видеть
            симметрию, прямые и касательные. Для криптографии нужна другая среда:
            конечное множество точек и точная арифметика без округления. Поэтому
            координаты переносят из <InlineMath math="\mathbb{R}" /> в конечное поле.
          </p>
        </section>

        <section className="article-subsection" aria-labelledby="modular-residues-title">
          <h3 id="modular-residues-title">Остатки по модулю</h3>
          <p>
            Для простого числа <InlineMath math="p" /> поле{' '}
            <InlineMath math="\mathbb{F}_p" /> состоит из остатков:
          </p>
          <div className="formula-block">
            <BlockMath math="\mathbb{F}_p = \{0, 1, \dots, p - 1\}" />
          </div>
          <p>
            После <InlineMath math="p - 1" /> счет возвращается к нулю. Все результаты
            сложения и умножения приводятся к одному из этих остатков.
          </p>
          <div className="formula-block">
            <BlockMath
              math={String.raw`\begin{aligned}
(9 + 7) \bmod 11 &= 5,\\
(9 \cdot 7) \bmod 11 &= 8.
\end{aligned}`}
            />
          </div>
        </section>

        <section className="article-subsection" aria-labelledby="field-property-title">
          <h3 id="field-property-title">Почему это поле</h3>
          <p>
            Главное свойство простого <InlineMath math="p" />: у каждого ненулевого
            остатка есть обратный элемент. Это позволяет делить внутри той же
            системы остатков, заменяя деление умножением на обратный элемент.
          </p>
          <div className="formula-block">
            <BlockMath
              math={String.raw`\begin{aligned}
x \cdot x^{-1} &\equiv 1 \pmod p,\\
x / y &= x \cdot y^{-1}.
\end{aligned}`}
            />
          </div>
          <p>
            Например, <InlineMath math="3^{-1} \equiv 4 \pmod{11}" />, потому что{' '}
            <InlineMath math="3 \cdot 4 \equiv 1 \pmod{11}" />. Если модуль не
            простой, это ломается: у числа <InlineMath math="2" /> по модулю{' '}
            <InlineMath math="4" /> нет обратного, потому что произведение с ним
            всегда дает четный остаток.
          </p>
        </section>

        <section className="article-subsection" aria-labelledby="finite-curve-definition-title">
          <h3 id="finite-curve-definition-title">Кривая над F_p</h3>
          <p>
            То же уравнение Вейерштрасса читается по модулю <InlineMath math="p" />:
            линия на плоскости превращается в конечную сетку точек, но алгебра
            сложения остается той же. Все операции над координатами выполняются
            по модулю.
          </p>
          <div className="formula-block">
            <BlockMath
              math={String.raw`E(\mathbb{F}_p) =
\{(x, y) \in \mathbb{F}_p^2 \mid y^2 \equiv x^3 + ax + b \pmod p\} \cup \{0\}`}
            />
          </div>
          <p>Гладкость тоже проверяется как сравнение по модулю:</p>
          <div className="formula-block">
            <BlockMath math="4a^3 + 27b^2 \not\equiv 0 \pmod p" />
          </div>
          <p>
            Ниже один и тот же многочлен показан для четырех простых модулей.
            Черные маркеры - все конечные решения сравнения, а отдельный элемент{' '}
            <InlineMath math="0" /> все еще добавляется как нейтральная точка группы.
          </p>
          <div className="formula-block">
            <BlockMath math="y^2 \equiv x^3 - 7x + 10 \pmod p,\quad p \in \{19, 97, 127, 487\}" />
          </div>

          <FiniteFieldCurvePlot />

          <section className="article-subsection" aria-labelledby="finite-addition-title">
            <h3 id="finite-addition-title">Сложение на конечной сетке</h3>
            <p>
              Геометрическое правило не исчезает: через <InlineMath math="P" /> и{' '}
              <InlineMath math="Q" /> все еще проходит линия, она находит третью
              точку пересечения <InlineMath math="-R" />, а затем мы отражаем ее в{' '}
              <InlineMath math="R = P + Q" />. Отличие только в том, что линия и
              координаты считаются по модулю <InlineMath math="p" />.
            </p>
            <div className="formula-block">
              <BlockMath
                math={String.raw`\begin{aligned}
m &= (y_Q - y_P)(x_Q - x_P)^{-1} \pmod p,\\
x_R &= m^2 - x_P - x_Q \pmod p,\\
y_R &= m(x_P - x_R) - y_P \pmod p.
\end{aligned}`}
              />
            </div>
            <p>
              На рисунке ниже наклонные отрезки - это одна и та же модульная
              прямая: когда она выходит за верхнюю или нижнюю границу поля,
              остаток переносит ее обратно в сетку.
            </p>

            <FiniteFieldAdditionPlot />
          </section>
        </section>
      </section>
    </main>
  );
}
