import type { UniformRankGroup, UniformService } from '@/shared/model';

export const rankServiceTypes = ['police', 'internal-service', 'justice'] as const;
export type RankServiceType = (typeof rankServiceTypes)[number];

export const rankServiceLabels: Record<RankServiceType, string> = {
  police: 'Полиция',
  'internal-service': 'Внутренняя служба',
  justice: 'Юстиция',
};

export const rankServiceOptions = rankServiceTypes.map((value) => ({
  value,
  label: rankServiceLabels[value],
}));

const rankBases = [
  'Рядовой',
  'Младший сержант',
  'Сержант',
  'Старший сержант',
  'Старшина',
  'Прапорщик',
  'Старший прапорщик',
  'Младший лейтенант',
  'Лейтенант',
  'Старший лейтенант',
  'Капитан',
  'Майор',
  'Подполковник',
  'Полковник',
  'Генерал-майор',
  'Генерал-лейтенант',
  'Генерал-полковник',
] as const;

const rankSuffixes: Record<RankServiceType, string> = {
  police: 'полиции',
  'internal-service': 'внутренней службы',
  justice: 'юстиции',
};

export function getSpecialRankOptions(serviceType: RankServiceType): string[] {
  const ranks = ['Курсант', ...rankBases.map((rank) => `${rank} ${rankSuffixes[serviceType]}`)];
  if (serviceType === 'police') {
    ranks.push('Генерал полиции Российской Федерации');
  }
  return ranks;
}

export function getRankServiceType(
  serviceType?: RankServiceType,
  rank?: string,
): RankServiceType {
  if (serviceType && rankServiceTypes.includes(serviceType)) {
    return serviceType;
  }

  const normalizedRank = rank?.trim().toLocaleLowerCase('ru-RU') ?? '';
  if (normalizedRank.endsWith('внутренней службы')) {
    return 'internal-service';
  }
  if (normalizedRank.endsWith('юстиции')) {
    return 'justice';
  }
  return 'police';
}

export function getRankForService(rank: string | undefined, serviceType: RankServiceType): string {
  const normalizedRank = rank?.trim().toLocaleLowerCase('ru-RU') ?? '';
  if (!normalizedRank || normalizedRank === 'курсант') {
    return rank?.trim() ?? '';
  }

  if (normalizedRank === 'генерал полиции российской федерации') {
    return serviceType === 'police'
      ? 'Генерал полиции Российской Федерации'
      : `Генерал-полковник ${rankSuffixes[serviceType]}`;
  }

  const baseRank = normalizedRank.replace(/ (полиции|внутренней службы|юстиции)$/, '');
  const canonicalRank = rankBases.find(
    (candidate) => candidate.toLocaleLowerCase('ru-RU') === baseRank,
  );
  return canonicalRank
    ? `${canonicalRank} ${rankSuffixes[serviceType]}`
    : rank?.trim() ?? '';
}

export function getRankGroupFromSpecialRank(rank: string): UniformRankGroup {
  const normalizedRank = rank.toLocaleLowerCase('ru-RU');
  if (normalizedRank.includes('генерал')) {
    return 'highest';
  }

  if (
    normalizedRank.includes('лейтенант') ||
    normalizedRank.includes('капитан') ||
    normalizedRank.includes('майор') ||
    normalizedRank.includes('подполковник') ||
    normalizedRank.includes('полковник')
  ) {
    return 'senior-middle';
  }

  return 'junior-rank-file';
}

export type DepartmentOption = {
  label: string;
  uniformService: Exclude<UniformService, 'general'>;
};

export const departmentOptions: DepartmentOption[] = [
  { label: 'ДПС Госавтоинспекции', uniformService: 'dps' },
  { label: 'Патрульно-постовая служба (ППС)', uniformService: 'pps' },
  { label: 'Подразделение дознания', uniformService: 'investigation' },
  {
    label: 'Подразделение по контролю за оборотом наркотиков (УНК)',
    uniformService: 'investigation',
  },
  {
    label: 'Подразделение по вопросам миграции',
    uniformService: 'investigation',
  },
  {
    label: 'Подразделение экономической безопасности и противодействия коррупции',
    uniformService: 'investigation',
  },
  {
    label: 'Следственное подразделение',
    uniformService: 'investigation',
  },
  {
    label: 'Уголовный розыск',
    uniformService: 'oyr',
  },
  {
    label: 'Участковые уполномоченные полиции (УУП)',
    uniformService: 'yyp',
  },
  {
    label: 'Экспертно-криминалистическое подразделение',
    uniformService: 'expert',
  },
  { label: 'Иное подразделение', uniformService: 'investigation' },
];

export function getDepartmentOption(
  department: string,
  uniformService: Exclude<UniformService, 'general'>,
  position?: string,
): DepartmentOption {
  const fallbackDepartment = departmentOptions[departmentOptions.length - 1];
  const findByUniformService = (
    service: Exclude<UniformService, 'general'>,
  ): DepartmentOption | undefined =>
    departmentOptions.find((option) => option.uniformService === service);
  const selectedDepartment = departmentOptions.find((option) => option.label === department);
  if (selectedDepartment) {
    return selectedDepartment;
  }

  const normalizedPosition = position?.toLocaleLowerCase('ru-RU') ?? '';
  if (normalizedPosition.includes('эксперт')) {
    return findByUniformService('expert') ?? fallbackDepartment;
  }
  if (normalizedPosition.includes('участков')) {
    return findByUniformService('yyp') ?? fallbackDepartment;
  }
  if (normalizedPosition.includes('уголов') || normalizedPosition.includes('опер')) {
    return findByUniformService('oyr') ?? fallbackDepartment;
  }
  if (normalizedPosition.includes('дпс')) {
    return findByUniformService('dps') ?? fallbackDepartment;
  }
  if (normalizedPosition.includes('ппс')) {
    return findByUniformService('pps') ?? fallbackDepartment;
  }
  if (uniformService !== 'investigation') {
    return findByUniformService(uniformService) ?? fallbackDepartment;
  }
  if (normalizedPosition.includes('след')) {
    return departmentOptions.find(
      (option) => option.label === 'Следственное подразделение',
    ) ?? fallbackDepartment;
  }

  return fallbackDepartment;
}

export const clothingSizeOptions = Array.from({ length: 14 }, (_, index) =>
  String(40 + index * 2),
);
export const shoeSizeOptions = Array.from({ length: 14 }, (_, index) => String(35 + index));
export const headSizeOptions = Array.from({ length: 13 }, (_, index) => String(52 + index));
