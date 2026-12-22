import type { ExerciseDefinition } from './lesson-contract.mjs'
export const llnInlineDefinitions: ExerciseDefinition[]
export const llnCategories: {id:string;title:string;exerciseIds:string[]}[]
export const llnTypes: {typeId:string;mode:'index'|'seed';minimum:number;maximum:number}[]
export function generateLlnExercise(typeId:string,input:number):any
