import type { LessonDefinition } from '../lesson-contract.mjs'
import { DataTypeFlow } from './data-type-flow'
import { RatioBars } from './ratio-bars'
import { RatioMeter } from './ratio-meter'
import { VarianceDeviationBars } from './variance-deviation-bars'
import { InteractiveVarianceComparison, VarianceSimulation } from './interactive-variance-comparison'
import { PowerRootsNumberLine } from './power-roots-number-line'
import { PowerRootsSquareArea } from './power-roots-square-area'
import { SigmaExpansionStepper, SigmaSquareOrder, SigmaStructure } from './math-algebra-sigma'
import { PopulationFrameFigure, SampleMeanFigure } from './population-sample'
import { SamplingDesignFigure, SamplingErrorFigure } from './sampling-figures'
import { CountingEnumerationFigure, CountingTreeFigure } from './math-counting-figures'
import { ProbabilityConditionalGrid, ProbabilityEventGrid, ProbabilitySamplingSimulation } from './probability-foundations'
import { RandomVariablesProcessVariance, RandomVariablesUniformDensity } from './random-variables'
import { PoissonExposure, PoissonApproximation } from './poisson-figures'
import { BinomialProbabilities, BinomialSequences } from './binomial-figures'
import { NormalDensityFigure, NormalStandardFigure, NormalRegionFigure, NormalShapeFigure } from './normal-figures'
import { RunningMeanFigure, CltHistogramFigure } from './lln-figures'
import { SamplingDistributionFigure, SamplingMeanFigure } from './sampling-distributions-figures'

type IncludedLesson = Extract<LessonDefinition, { availability: 'included' }>
type Props = { lesson: IncludedLesson; figureId: string }

export function FigureRef({ lesson, figureId }: Props) {
  const figure = lesson.figures.find((item) => item.figureId === figureId)

  if (!figure) return <p>参照先の図が見つかりません。</p>
  if (figure.rendererRef === 'code:lln-running') return <RunningMeanFigure description={figure.altText} />
  if (figure.rendererRef === 'code:sampling-sample-means') return <SamplingMeanFigure description={figure.altText} />
  if (figure.rendererRef === 'code:sampling-t') return <SamplingDistributionFigure description={figure.altText} kind="t" />
  if (figure.rendererRef === 'code:sampling-chi-square') return <SamplingDistributionFigure description={figure.altText} kind="chi-square" />
  if (figure.rendererRef === 'code:sampling-f') return <SamplingDistributionFigure description={figure.altText} kind="f" />
  if (figure.rendererRef === 'code:clt-histogram') return <CltHistogramFigure description={figure.altText} />
  if (figure.rendererRef === 'code:normal-density') return <NormalDensityFigure description={figure.altText} />
  if (figure.rendererRef === 'code:normal-standardize') return <NormalStandardFigure description={figure.altText} />
  if (figure.rendererRef === 'code:normal-regions') return <NormalRegionFigure description={figure.altText} />
  if (figure.rendererRef === 'code:normal-shapes') return <NormalShapeFigure description={figure.altText} />
  if (figure.rendererRef === 'code:poisson-exposure') return <PoissonExposure description={figure.altText} />
  if (figure.rendererRef === 'code:poisson-binomial-approximation') return <PoissonApproximation description={figure.altText} />
  if (figure.rendererRef === 'code:binomial-sequences') return <BinomialSequences description={figure.altText} />
  if (figure.rendererRef === 'code:binomial-probabilities') return <BinomialProbabilities description={figure.altText} />
  if (figure.rendererRef === 'code:interactive-variance-comparison') {
    const mode = figure.figureId === 'FIG-DS-MEAN' ? 'mean'
      : figure.figureId === 'FIG-DS-DEVIATION' ? 'deviation'
        : figure.figureId === 'FIG-DS-STANDARD-DEVIATION' ? 'sd' : 'variance'
    return <InteractiveVarianceComparison mode={mode} />
  }
  if (figure.rendererRef === 'code:data-type-flow') return <DataTypeFlow description={figure.altText} />
  if (figure.rendererRef === 'code:ratio-meter') return <RatioMeter description={figure.altText} />
  if (figure.rendererRef === 'code:ratio-bars') return <RatioBars description={figure.altText} />
  if (figure.rendererRef === 'code:variance-simulation') return <VarianceSimulation />
  if (figure.rendererRef === 'code:variance-deviation-bars') {
    return <VarianceDeviationBars description={figure.altText} />
  }
  if (figure.rendererRef === 'code:power-roots-number-line') return <PowerRootsNumberLine description={figure.altText} />
  if (figure.rendererRef === 'code:power-roots-square-area') return <PowerRootsSquareArea description={figure.altText} />
  if (figure.rendererRef === 'code:sigma-structure') return <SigmaStructure description={figure.altText} />
  if (figure.rendererRef === 'code:sigma-expansion-stepper') return <SigmaExpansionStepper description={figure.altText} />
  if (figure.rendererRef === 'code:sigma-square-order') return <SigmaSquareOrder description={figure.altText} />
  if (figure.rendererRef === 'code:population-frame') return <PopulationFrameFigure />
  if (figure.rendererRef === 'code:sample-mean') return <SampleMeanFigure />
  if (figure.rendererRef === 'code:sampling-error') return <SamplingErrorFigure />
  if (figure.rendererRef === 'code:sampling-design') return <SamplingDesignFigure />
  if (figure.rendererRef === 'code:math-counting-tree') return <CountingTreeFigure />
  if (figure.rendererRef === 'code:math-counting-enumeration') return <CountingEnumerationFigure />
  if (figure.rendererRef === 'code:probability-sampling-simulation') return <ProbabilitySamplingSimulation />
  if (figure.rendererRef === 'code:probability-event-grid') return <ProbabilityEventGrid />
  if (figure.rendererRef === 'code:probability-conditional-grid') return <ProbabilityConditionalGrid />
  if (figure.rendererRef === 'code:random-variables-uniform-density') {
    return <RandomVariablesUniformDensity description={figure.altText} />
  }
  if (figure.rendererRef === 'code:random-variables-process-variance') {
    return <RandomVariablesProcessVariance description={figure.altText} />
  }
  return <p>この図はまだ表示できません。</p>
}
