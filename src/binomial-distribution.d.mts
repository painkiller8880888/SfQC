export declare function binomialWeights(n: number, tenths: number): { numerators: bigint[]; denominator: bigint }
export declare function binomialEvent(n: number, tenths: number, k: number, mode: string): {
  numerators: bigint[]; denominator: bigint; selected: boolean[]; sum: bigint; complement: bigint
}
export declare function exactDecimal(numerator: bigint, denominator: bigint): string
export declare function roundedProbability(numerator: bigint, denominator: bigint, digits?: number): string
export declare function figureProbability(numerator: bigint, denominator: bigint): string
