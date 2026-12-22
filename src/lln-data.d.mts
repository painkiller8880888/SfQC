export function uniformStream(seed:number): ()=>number
export const llnSeed:number
export const cltSeed:number
export const sampleSizes:number[]
export const repetitions:number
export const histogramDensityMax:number
export const plotColors:{background:string;ink:string;curve:string;bar:string;edge:string}
export function cumulativeMeans():number[]
export function standardizedMeans(n:number):number[]
export function histogram(values:number[]):{below:number;above:number;bins:{left:number;count:number;density:number}[]}
export function normalDensity(z:number):number
