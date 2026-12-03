import type {
    UniformCondition,
    UniformDuty,
    UniformGender,
    UniformRankGroup,
    UniformService,
} from '@/shared/model';
import type { RankServiceType } from './profileOptions';

export type Gender = Exclude<UniformGender, 'unisex'>;

export interface UserIdentity {
    firstName: string;
    lastName: string;
    middleName?: string;
    birthDate?: string;
}

export interface UserService {
    rank?: string;
    rankServiceType?: RankServiceType;
    position?: string;
    department: string;
    locationName?: string;
    serviceStartDate?: string;
    uniformService: Exclude<UniformService, 'general'>;
    rankGroup: UniformRankGroup;
    uniformDuties: UniformDuty[];
    uniformConditions: UniformCondition[];
}

export interface UserMeasurements {
    gender?: Gender;
    height?: number;
    weight?: number;
    clothingSize?: string;
    shoeSize?: string;
    headSize?: string;
}

export interface User {
    id: string;
    badgeNumber: string;
    phone: string;
    email?: string;

    identity: UserIdentity;
    service: UserService;
    measurements: UserMeasurements;
}

export interface AuthCredentials {
    badgeNumber: string;
    password: string;
}
