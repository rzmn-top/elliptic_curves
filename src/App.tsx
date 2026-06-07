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
            конечное множество точек и точная арифметика без округления.
            Вычисления с вещественными числами в компьютере обычно идут через
            floating-point значения, где возможны ошибки precision. Остатки по
            модулю - это целые числа: сложение, умножение и обратные элементы
            дают точный целочисленный результат. Поэтому координаты переносят из{' '}
            <InlineMath math="\mathbb{R}" /> в конечное поле.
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

      <section className="text-section full-width-section" aria-labelledby="subgroup-title">
        <h2 className="part-title" id="subgroup-title">Подгруппы и базовая точка</h2>

        <section className="article-subsection" aria-labelledby="cyclic-subgroup-title">
          <h3 id="cyclic-subgroup-title">Кратные точки и циклическая подгруппа</h3>
          <p>
            Над <InlineMath math="\mathbb{F}_p" /> скалярное умножение означает ту же
            идею повторного сложения, но все координаты и наклоны после каждого
            шага приводятся по модулю <InlineMath math="p" />. Нейтральная точка{' '}
            <InlineMath math="0" /> не имеет координат в сетке, но остается
            частью группы: она нужна как результат сложения противоположных
            точек и как элемент, который не меняет точку при сложении. Без{' '}
            <InlineMath math="0" /> множество точек не было бы замкнуто и не
            содержало бы обратный элемент для каждой точки.
          </p>
          <div className="formula-block">
            <BlockMath
              math={String.raw`\begin{aligned}
nP &= P + \dots + P,\\
0P &= 0,\\
P + 0 &= P,\\
P + (-P) &= 0.
\end{aligned}`}
            />
          </div>
          <p>
            Возьмем кривую <InlineMath math="y^2 \equiv x^3 + 2x + 3 \pmod{97}" />{' '}
            и точку <InlineMath math="P=(3,6)" />. Последовательность кратных этой
            точки не растет бесконечно: после <InlineMath math="4P" /> следующий
            шаг возвращает нас в <InlineMath math="0" />. Поэтому порядок точки
            равен <InlineMath math="5" />, а все кратные повторяют один цикл.
            Это множество кратных называется циклической подгруппой, порожденной
            точкой <InlineMath math="P" />.
          </p>
          <div className="formula-block">
            <BlockMath math="kP = (k \bmod 5)P" />
          </div>

          <div className="subgroup-table-block">
            <table className="subgroup-table">
              <caption>Кратные точки для P=(3,6)</caption>
              <thead>
                <tr>
                  <th scope="col">k</th>
                  <th scope="col">k mod 5</th>
                  <th scope="col">kP</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['0', '0', '0'],
                  ['1', '1', '(3,6)'],
                  ['2', '2', '(80,10)'],
                  ['3', '3', '(80,87)'],
                  ['4', '4', '(3,91)'],
                  ['5', '0', '0'],
                  ['6', '1', '(3,6)'],
                  ['7', '2', '(80,10)'],
                  ['8', '3', '(80,87)'],
                  ['9', '4', '(3,91)']
                ].map(([scalar, reducedScalar, point]) => (
                  <tr key={scalar} data-testid="cyclic-subgroup-multiple-row">
                    <td>{scalar}</td>
                    <td>{reducedScalar}</td>
                    <td>{point}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="article-subsection" aria-labelledby="point-order-title">
          <h3 id="point-order-title">Порядок точки</h3>
          <p>
            Порядок точки - это минимальное положительное число{' '}
            <InlineMath math="n" />, для которого <InlineMath math="nP=0" />. До
            этого момента все кратные остаются внутри той же группы, потому что
            сумма двух кратных снова является кратным той же точки:{' '}
            <InlineMath math="nP + mP = (n + m)P" />.
          </p>
          <div className="formula-block">
            <BlockMath
              math={String.raw`\begin{aligned}
\operatorname{ord}(P) &= \min\{n > 0 \mid nP = 0\},\\
nP + mP &= (n + m)P.
\end{aligned}`}
            />
          </div>
        </section>

        <section className="article-subsection" aria-labelledby="lagrange-title">
          <h3 id="lagrange-title">Теорема Лагранжа</h3>
          <p>
            Для кривой <InlineMath math="y^2 = x^3 - x + 3" /> над{' '}
            <InlineMath math="\mathbb{F}_{37}" /> полный порядок группы равен{' '}
            <InlineMath math="N=42" />. Теорема Лагранжа говорит, что порядок любой
            подгруппы делит порядок всей группы, поэтому возможные порядки точек
            лежат среди делителей <InlineMath math="42" />: 1, 2, 3, 6, 7, 14, 21, 42.
          </p>
          <p>
            Например, точка <InlineMath math="P=(2,3)" /> имеет порядок{' '}
            <InlineMath math="7" />: первые шесть кратных конечны, а{' '}
            <InlineMath math="7P=0" />. Для малых кривых порядок можно
            найти перечислением точек; реальные параметры считают специальными
            алгоритмами.
          </p>
          <div className="formula-block">
            <BlockMath math="\operatorname{ord}(P) \mid \#E(\mathbb{F}_p)" />
          </div>
          <p>
            Интуиция делимости такая: подгруппа <InlineMath math="H=\langle P\rangle" />{' '}
            разбивает всю группу точек на непересекающиеся блоки одинакового
            размера. Эти блоки называются смежными классами. Если блоков{' '}
            <InlineMath math="m" />, то полный порядок группы равен{' '}
            <InlineMath math="m|H|" />, поэтому <InlineMath math="|H|" /> обязан
            делить <InlineMath math="N" />.
          </p>
          <div className="formula-block">
            <BlockMath
              math={String.raw`E(\mathbb{F}_p)=H\cup(g_1+H)\cup(g_2+H)\cup\cdots,\qquad N=m|H|`}
            />
          </div>
        </section>

        <section className="article-subsection" aria-labelledby="base-point-title">
          <h3 id="base-point-title">Поиск базовой точки</h3>
          <p>
            В криптографических параметрах выбирают большую подгруппу порядка{' '}
            <InlineMath math="n" /> и базовую точку <InlineMath math="G" /> внутри
            нее. Если полный порядок кривой равен <InlineMath math="N" />, то
            отношение <InlineMath math="h = N / n" /> называется кофактором.
            На практике обычно выбирают семейства кривых с большим простым{' '}
            <InlineMath math="n" /> и маленьким <InlineMath math="h" />: тогда
            проще подобрать точку, которая порождает подгруппу размера{' '}
            <InlineMath math="n" />.
          </p>
          <div className="formula-block">
            <BlockMath
              math={String.raw`\begin{aligned}
h &= N / n,\\
n(hP)&=0
\end{aligned}`}
            />
          </div>
          <p>
            Умножение кандидата на кофактор переводит его в выбранную подгруппу:
            <InlineMath math="n(hP)=0" />.{' '}
            Для примера с <InlineMath math="N=42" /> и <InlineMath math="n=7" />{' '}
            получаем <InlineMath math="h=6" />. Кандидат{' '}
            <InlineMath math="P_1=(3,8)" /> не подходит, потому что{' '}
            <InlineMath math="6P_1=0" />. Кандидат <InlineMath math="P_2=(1,15)" />{' '}
            дает <InlineMath math="G=6P_2=(2,3)" />, и эта точка имеет порядок 7.
          </p>
          <p>
            Важно: из <InlineMath math="nG=0" /> следует только то, что порядок{' '}
            <InlineMath math="G" /> делит <InlineMath math="n" />. Если{' '}
            <InlineMath math="n" /> простое, вариантов всего два:{' '}
            <InlineMath math="\operatorname{ord}(G)=1" /> или{' '}
            <InlineMath math="\operatorname{ord}(G)=n" />. Поэтому проверка{' '}
            <InlineMath math="G\ne0" /> превращает <InlineMath math="G=hP" /> в
            базовую точку нужного порядка.
          </p>
          <p>
            Кофактор полезен не только как отношение <InlineMath math="N/n" />.
            Он показывает, есть ли вне рабочей подгруппы маленькие подгруппы.
            В этом и состоит cofactor clearing: кандидата на базовую точку
            умножают на <InlineMath math="h" /> и получают{' '}
            <InlineMath math="G=hP" /> в большой подгруппе. В протоколах так же
            очищают входную точку перед умножением на секретный скаляр: иначе
            злоумышленник может подставить точку малого порядка и узнать остатки
            закрытого ключа по малым делителям. Про закрытый ключ будет сказано
            позже.
          </p>

          <div className="subgroup-table-block">
            <dl className="base-point-readout" aria-label="Параметры поиска базовой точки">
              <div>
                <dt>N</dt>
                <dd>42</dd>
              </div>
              <div>
                <dt>n</dt>
                <dd>7</dd>
              </div>
              <div>
                <dt>h</dt>
                <dd>6</dd>
              </div>
            </dl>
            <table className="subgroup-table base-point-table">
              <caption>Попытки получить G = hP</caption>
              <thead>
                <tr>
                  <th scope="col">Точка</th>
                  <th scope="col">Кандидат</th>
                  <th scope="col">hP</th>
                  <th scope="col">Итог</th>
                </tr>
              </thead>
              <tbody>
                <tr data-testid="base-point-attempt-row">
                  <td>P_1</td>
                  <td>(3,8)</td>
                  <td>6P_1 = 0</td>
                  <td>отказ</td>
                </tr>
                <tr data-testid="base-point-attempt-row">
                  <td>P_2</td>
                  <td>(1,15)</td>
                  <td>6P_2 = (2,3)</td>
                  <td>успех</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="article-subsection subgroup-takeaway" aria-labelledby="ecdlp-title">
          <h3 id="ecdlp-title">Дискретный логарифм</h3>
          <p>
            После выбора базовой точки рабочая операция выглядит как{' '}
            <InlineMath math="Q = kG" />. По известным <InlineMath math="k" /> и{' '}
            <InlineMath math="G" /> точку <InlineMath math="Q" /> легко получить
            через double-and-add. Обратная задача - восстановить{' '}
            <InlineMath math="k" /> по <InlineMath math="G" /> и{' '}
            <InlineMath math="Q" /> - называется дискретным логарифмом на
            эллиптической кривой и именно она должна оставаться трудной.
          </p>
        </section>
      </section>

      <section className="text-section full-width-section" aria-labelledby="ecdh-title">
        <h2 className="part-title" id="ecdh-title">ECDH: общий секрет</h2>
        <p className="lead compact-lead">
          После выбора базовой точки можно перейти от абстрактного скалярного
          умножения к обмену ключами. ECDH нужен для того, чтобы две стороны
          получили одну и ту же точку, не передавая секретные скаляры по сети.
        </p>

        <section className="article-subsection" aria-labelledby="ecdh-keys-title">
          <h3 id="ecdh-keys-title">Закрытый и открытый ключ</h3>
          <p>
            В рабочей подгруппе закрытый ключ - это секретный скаляр{' '}
            <InlineMath math="d" />. Его выбирают из диапазона{' '}
            <InlineMath math="1 \le d < n" />, где <InlineMath math="n" /> - порядок
            базовой точки <InlineMath math="G" />. Открытый ключ - это точка,
            полученная скалярным умножением:
          </p>
          <div className="formula-block">
            <BlockMath math="Q=dG" />
          </div>
          <p>
            Точку <InlineMath math="Q" /> можно публиковать. Чтобы восстановить{' '}
            <InlineMath math="d" /> по известным <InlineMath math="G" /> и{' '}
            <InlineMath math="Q" />, нужно решить дискретный логарифм на
            эллиптической кривой.
          </p>
        </section>

        <section className="article-subsection" aria-labelledby="ecdh-example-title">
          <h3 id="ecdh-example-title">Статичный пример</h3>
          <p>
            Возьмем уже знакомую кривую над конечным полем, базовую точку и
            подгруппу порядка 7:
          </p>
          <div className="formula-block">
            <BlockMath math="E: y^2 \equiv x^3 - x + 3 \pmod{37},\qquad G=(2,3),\qquad n=7" />
          </div>
          <p>
            Алиса выбирает закрытый ключ <InlineMath math="d_A=2" />, Боб выбирает{' '}
            <InlineMath math="d_B=5" />. Их открытые ключи считаются так:
          </p>
          <div className="formula-block">
            <BlockMath math="Q_A=d_AG,\qquad Q_B=d_BG" />
          </div>
          <div className="formula-block">
            <BlockMath math="Q_A=2G=(23,14),\qquad Q_B=5G=(23,23)" />
          </div>

          <div className="subgroup-table-block">
            <table className="subgroup-table">
              <caption>Ключи участников ECDH</caption>
              <thead>
                <tr>
                  <th scope="col">Участник</th>
                  <th scope="col">Закрытый ключ</th>
                  <th scope="col">Открытый ключ</th>
                </tr>
              </thead>
              <tbody>
                <tr data-testid="ecdh-key-row">
                  <td>Алиса</td>
                  <td>d_A=2</td>
                  <td>Q_A=(23,14)</td>
                </tr>
                <tr data-testid="ecdh-key-row">
                  <td>Боб</td>
                  <td>d_B=5</td>
                  <td>Q_B=(23,23)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="article-subsection" aria-labelledby="ecdh-secret-title">
          <h3 id="ecdh-secret-title">Вычисление общего секрета</h3>
          <p>
            Каждая сторона умножает чужой открытый ключ на свой закрытый ключ.
            Алиса не знает <InlineMath math="d_B" />, а Боб не знает{' '}
            <InlineMath math="d_A" />, но результатом становится одна и та же
            точка <InlineMath math="S" />:
          </p>
          <div className="formula-block">
            <BlockMath
              math={String.raw`\begin{aligned}
S_A &= d_AQ_B = 2(23,23) = 3G = (21,17),\\
S_B &= d_BQ_A = 5(23,14) = 3G = (21,17).
\end{aligned}`}
            />
          </div>

          <div className="subgroup-table-block">
            <table className="subgroup-table">
              <caption>Две стороны приходят к одной точке</caption>
              <thead>
                <tr>
                  <th scope="col">Сторона</th>
                  <th scope="col">Расчет</th>
                  <th scope="col">Общая точка</th>
                </tr>
              </thead>
              <tbody>
                <tr data-testid="ecdh-secret-row">
                  <td>Алиса</td>
                  <td>S_A = 2Q_B = 2(23,23) = 3G</td>
                  <td>S=(21,17)</td>
                </tr>
                <tr data-testid="ecdh-secret-row">
                  <td>Боб</td>
                  <td>S_B = 5Q_A = 5(23,14) = 3G</td>
                  <td>S=(21,17)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p>
            Равенство следует из ассоциативности скалярного умножения и
            коммутативности обычного умножения скаляров:
          </p>
          <div className="formula-block">
            <BlockMath math="d_AQ_B=d_A(d_BG)=(d_Ad_B)G=(d_Bd_A)G=d_B(d_AG)=d_BQ_A" />
          </div>
          <div className="formula-block">
            <BlockMath math="S=d_AQ_B=d_BQ_A=(21,17)" />
          </div>
          <p>
            ECDH сам по себе не шифрует сообщение. Он дает общую точку{' '}
            <InlineMath math="S" />, из которой затем получают симметричный ключ
            через KDF или хеш. Детали симметричного шифрования здесь остаются за
            пределами главы.
          </p>
        </section>
      </section>

      <section className="text-section full-width-section" aria-labelledby="ecdsa-title">
        <h2 className="part-title" id="ecdsa-title">ECDSA: цифровая подпись</h2>
        <p className="lead compact-lead">
          ECDSA решает другую задачу: это не шифрование и не общий секрет, а
          цифровая подпись сообщения. Закрытый ключ создает подпись, а открытый
          ключ позволяет любому проверить, что подпись действительно связана с
          этим ключом и сообщением.
        </p>

        <section className="article-subsection" aria-labelledby="ecdsa-inputs-title">
          <h3 id="ecdsa-inputs-title">Входы подписи</h3>
          <p>
            Используем ту же игрушечную подгруппу, что и в ECDH. Эти маленькие
            параметры нужны только для ручной проверки арифметики и непригодны
            для реальной криптографии:
          </p>
          <div className="formula-block">
            <BlockMath math={String.raw`E: y^2 \equiv x^3 - x + 3 \pmod{37},\qquad G=(2,3),\qquad n=7`} />
          </div>
          <p>
            У подписывающего есть закрытый ключ <InlineMath math="d" /> и
            открытый ключ <InlineMath math="Q=dG" />. Для конкретного сообщения
            берут его хеш <InlineMath math="z" /> и одноразовый nonce{' '}
            <InlineMath math="k" />. Именно <InlineMath math="k" /> делает
            каждую подпись свежей.
          </p>
          <div className="formula-block">
            <BlockMath
              math={String.raw`\begin{aligned}
d &= 2,\qquad Q=dG=2G=(23,14),\\
z &= 4,\qquad k=2.
\end{aligned}`}
            />
          </div>
        </section>

        <section className="article-subsection" aria-labelledby="ecdsa-signing-title">
          <h3 id="ecdsa-signing-title">Создание подписи</h3>
          <p>
            Сначала nonce превращают в точку <InlineMath math="R" />. Затем из ее{' '}
            <InlineMath math="x" />-координаты получают <InlineMath math="r" />, а
            значение <InlineMath math="s" /> связывает хеш сообщения, закрытый
            ключ и nonce:
          </p>
          <div className="formula-block">
            <BlockMath math="R=kG=(x_R,y_R)" />
          </div>
          <div className="formula-block">
            <BlockMath math={String.raw`r=x_R \bmod n,\qquad s=k^{-1}(z+rd)\bmod n`} />
          </div>
          <div className="formula-block">
            <BlockMath math={String.raw`\sigma=(r,s)`} />
          </div>
          <p>
            В нашем примере <InlineMath math="k=2" />, поэтому{' '}
            <InlineMath math="R=2G=(23,14)" />. По модулю порядка подгруппы
            получаем <InlineMath math="r=23 \bmod 7=2" />. Так как{' '}
            <InlineMath math="2^{-1}\equiv4 \pmod 7" />, выходит{' '}
            <InlineMath math="s=4" />.
          </p>

          <div className="subgroup-table-block">
            <table className="subgroup-table">
              <caption>Статичный пример подписи ECDSA</caption>
              <thead>
                <tr>
                  <th scope="col">d</th>
                  <th scope="col">Q</th>
                  <th scope="col">z</th>
                  <th scope="col">k</th>
                  <th scope="col">R</th>
                  <th scope="col">r</th>
                  <th scope="col">s</th>
                  <th scope="col">Подпись</th>
                </tr>
              </thead>
              <tbody>
                <tr data-testid="ecdsa-signing-row">
                  <td>d=2</td>
                  <td>Q=(23,14)</td>
                  <td>z=4</td>
                  <td>k=2</td>
                  <td>R=(23,14)</td>
                  <td>r=2</td>
                  <td>s=4</td>
                  <td>
                    <InlineMath math={String.raw`\sigma=(2,4)`} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="article-subsection" aria-labelledby="ecdsa-verification-title">
          <h3 id="ecdsa-verification-title">Проверка подписи</h3>
          <p>
            Проверяющий не знает закрытый ключ <InlineMath math="d" /> и nonce{' '}
            <InlineMath math="k" />. Он использует только открытый ключ{' '}
            <InlineMath math="Q" />, хеш сообщения <InlineMath math="z" /> и
            подпись <InlineMath math="(r,s)" />:
          </p>
          <div className="formula-block">
            <BlockMath math={String.raw`w=s^{-1}\bmod n,\qquad u_1=zw\bmod n,\qquad u_2=rw\bmod n`} />
          </div>
          <div className="formula-block">
            <BlockMath math={String.raw`X=u_1G+u_2Q,\qquad v=x_X\bmod n`} />
          </div>
          <p>
            Для подписи <InlineMath math="\sigma=(2,4)" /> получаем{' '}
            <InlineMath math="w=4^{-1}=2" />, <InlineMath math="u_1=1" /> и{' '}
            <InlineMath math="u_2=4" />. Тогда{' '}
            <InlineMath math="X=1G+4Q=2G=(23,14)" />, а{' '}
            <InlineMath math="v=23 \bmod 7=2" /> совпадает с{' '}
            <InlineMath math="r" />. Значит, подпись верна.
          </p>

          <div className="subgroup-table-block">
            <table className="subgroup-table">
              <caption>Проверка пары (r,s)</caption>
              <thead>
                <tr>
                  <th scope="col">w</th>
                  <th scope="col">u_1</th>
                  <th scope="col">u_2</th>
                  <th scope="col">X</th>
                  <th scope="col">v</th>
                  <th scope="col">Итог</th>
                </tr>
              </thead>
              <tbody>
                <tr data-testid="ecdsa-verification-row">
                  <td>w=2</td>
                  <td>u_1=1</td>
                  <td>u_2=4</td>
                  <td>X=(23,14)</td>
                  <td>v=2</td>
                  <td>v=r</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="article-subsection" aria-labelledby="ecdsa-correctness-title">
          <h3 id="ecdsa-correctness-title">Почему проверка сходится</h3>
          <p>
            Подстановка <InlineMath math="Q=dG" /> и формулы для{' '}
            <InlineMath math="s" /> сводит восстановленную точку к той же точке{' '}
            <InlineMath math="R=kG" />, которая использовалась при подписи:
          </p>
          <div className="formula-block">
            <BlockMath math={String.raw`X=s^{-1}zG+s^{-1}rQ=s^{-1}(z+rd)G=kG`} />
          </div>
          <p>
            Поэтому проверяющий сравнивает не весь <InlineMath math="R" />, а
            только значение <InlineMath math="v=x_X\bmod n" /> с{' '}
            <InlineMath math="r" />.
          </p>
          <p>
            Критичное требование: nonce <InlineMath math="k" /> должен быть
            одноразовым и непредсказуемым. При повторе <InlineMath math="k" />
            совпадает <InlineMath math="r" />, а закрытый ключ может быть
            восстановлен из двух подписей. На практике часто используют RFC 6979:
            он детерминированно получает nonce из закрытого ключа и хеша
            сообщения, чтобы не полагаться на слабый генератор случайных чисел.
          </p>
        </section>
      </section>

      <section className="text-section full-width-section" aria-labelledby="ecc-rsa-title">
        <h2 className="part-title" id="ecc-rsa-title">ECC и RSA: почему ключи ECC меньше</h2>
        <p className="lead compact-lead">
          RSA и ECDSA строят асимметрию на разных математических задачах. Поэтому
          длины ключей нельзя сравнивать напрямую: нужно сравнивать трудность
          восстановления закрытого ключа.
        </p>

        <div className="attack-comparison-grid">
          <section className="attack-block" aria-labelledby="rsa-attack-title">
            <h3 id="rsa-attack-title">RSA</h3>
            <p>
              Закрытый ключ RSA можно восстановить, если разложить модуль на два
              простых множителя. Зная <InlineMath math="p" /> и{' '}
              <InlineMath math="q" />, можно вычислить <InlineMath math="\varphi(N)" />{' '}
              и затем закрытый показатель <InlineMath math="d" />.
            </p>
            <div className="formula-block small-formula">
              <BlockMath math="N=pq" />
            </div>
            <p>Наивный перебор делителей растет как:</p>
            <div className="formula-block small-formula">
              <BlockMath math="O(\sqrt{N})" />
            </div>
            <p>
              Лучшие классические атаки используют факторизацию, например GNFS,
              и работают субэкспоненциально:
            </p>
            <div className="formula-block small-formula">
              <BlockMath
                math={String.raw`\exp\left(O\left((\ln N)^{1/3}(\ln\ln N)^{2/3}\right)\right)`}
              />
            </div>
          </section>

          <section className="attack-block" aria-labelledby="ecdsa-attack-title">
            <h3 id="ecdsa-attack-title">ECDSA / ECC</h3>
            <p>
              Закрытый ключ ECDSA - это скаляр <InlineMath math="d" /> в
              уравнении открытого ключа. Чтобы найти его по{' '}
              <InlineMath math="G" /> и <InlineMath math="Q" />, нужно решить
              дискретный логарифм на эллиптической кривой.
            </p>
            <div className="formula-block small-formula">
              <BlockMath math="Q=dG" />
            </div>
            <p>Наивный перебор всех скаляров растет как:</p>
            <div className="formula-block small-formula">
              <BlockMath math="O(n)" />
            </div>
            <p>
              Лучшие универсальные классические атаки на ECDLP, например
              baby-step giant-step и Pollard rho, имеют порядок:
            </p>
            <div className="formula-block small-formula">
              <BlockMath math="O(\sqrt{n})" />
            </div>
          </section>
        </div>

        <section className="article-subsection" aria-labelledby="key-size-comparison-title">
          <h3 id="key-size-comparison-title">Сравнение размеров ключей</h3>
          <p>
            Практический результат этого различия виден в учебном сравнении
            классической стойкости: например, RSA-3072 примерно соответствует
            ECC-256.
          </p>
          <div className="subgroup-table-block key-size-table-block">
            <table className="subgroup-table key-size-table">
              <caption>Сопоставимые уровни классической стойкости</caption>
              <thead>
                <tr>
                  <th scope="col">Размер ключа RSA, биты</th>
                  <th scope="col">Размер ключа ECC, биты</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['1024', '160'],
                  ['2048', '224'],
                  ['3072', '256'],
                  ['7680', '384'],
                  ['15360', '521']
                ].map(([rsaBits, eccBits]) => (
                  <tr key={rsaBits} data-testid="rsa-ecc-key-size-row">
                    <td>{rsaBits}</td>
                    <td>{eccBits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="article-subsection ecc-rsa-takeaway" aria-labelledby="ecc-rsa-takeaway-title">
          <h3 id="ecc-rsa-takeaway-title">Вывод</h3>
          <p>
            ECC дает сопоставимый классический уровень защиты при намного меньшем
            размере ключа. Поэтому ECDSA удобнее для TLS, мобильных устройств и
            систем, где важны трафик, память и скорость. Но ни RSA, ни ECDSA не
            являются постквантовыми схемами.
          </p>
        </section>
      </section>

      <section className="text-section full-width-section" aria-labelledby="crypto-questions-title">
        <h2 className="part-title" id="crypto-questions-title">Неочевидные вопросы для доклада</h2>
        <p className="lead compact-lead">
          Эти вопросы стоит проговорить отдельно: они связывают математику
          кривой с ECDH, ECDSA и сравнением с RSA.
        </p>

        <div className="qa-grid">
          <section className="qa-block" aria-labelledby="ecdh-question-title">
            <h3 id="ecdh-question-title">Почему в ECDH секрет у Алисы и Боба одинаковый?</h3>
            <p>
              Подробный вывод дан в главе «ECDH: общий секрет». Коротко: Алиса
              и Боб получают одну и ту же точку{' '}
              <InlineMath math="d_AQ_B=d_BQ_A" /> благодаря ассоциативности
              скалярного умножения и коммутативности умножения скаляров. Затем
              эту точку превращают в симметричный ключ через KDF.
            </p>
          </section>

          <section className="qa-block" aria-labelledby="ecdsa-r-question-title">
            <h3 id="ecdsa-r-question-title">Откуда берется r в ECDSA?</h3>
            <p>
              Подробный вывод <InlineMath math="r" /> и проверка пары{' '}
              <InlineMath math="(r,s)" /> теперь даны в главе «ECDSA: цифровая
              подпись». Коротко: <InlineMath math="r" /> берется из{' '}
              <InlineMath math="x" />-координаты одноразовой точки, построенной
              по nonce <InlineMath math="k" />.
            </p>
          </section>

          <section className="qa-block" aria-labelledby="gnfs-question-title">
            <h3 id="gnfs-question-title">Почему GNFS работает для RSA, но не переносится на ECC?</h3>
            <p>
              RSA опирается на факторизацию <InlineMath math="N=pq" />. Для
              обычных целых чисел есть простые множители, гладкие числа,
              факторные базы и решето. Эти структуры позволяют GNFS собрать
              много линейных соотношений и найти разложение.
            </p>
            <p>
              В группе точек <InlineMath math="E(\mathbb{F}_q)" /> элемент - это
              точка, а операция - сложение точек. У случайной точки нет полезного
              аналога разложения на маленькие простые множители, поэтому
              индекс-калькулус и GNFS не дают такой же субэкспоненциальной атаки
              на ECDLP.
            </p>
          </section>

          <section className="qa-block" aria-labelledby="rsa-question-title">
            <h3 id="rsa-question-title">Как RSA отличается от ECC?</h3>
            <p>
              В RSA легко перемножить два больших простых числа, но трудно по{' '}
              <InlineMath math="N=pq" /> восстановить <InlineMath math="p" /> и{' '}
              <InlineMath math="q" />. Открытый и закрытый показатели связаны
              сравнением:
            </p>
            <div className="formula-block">
              <BlockMath math="ed \equiv 1 \pmod{\varphi(N)},\qquad \varphi(N)=(p-1)(q-1)" />
            </div>
            <p>
              Шифрование или проверка подписи - это возведение в степень по
              модулю <InlineMath math="N" />. В ECC базовая операция другая:{' '}
              <InlineMath math="Q=kG" />. Безопасность строится не на
              факторизации, а на трудности восстановить скаляр по точкам.
            </p>
          </section>
        </div>
      </section>
    </main>
  );
}
