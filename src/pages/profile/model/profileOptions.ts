import { uniformGenderLabels, type UniformGender } from '@/shared/model';

export const profileGenderOptions = Object.entries(uniformGenderLabels)
  .filter(([gender]) => gender !== 'unisex') as [
  Exclude<UniformGender, 'unisex'>,
  string,
][];
