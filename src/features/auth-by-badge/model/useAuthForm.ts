import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import type { UniformGender, UniformService } from '@/shared/model';
import {
  departmentOptions,
  getRankForService,
  getRankGroupFromSpecialRank,
  getSpecialRankOptions,
  rankServiceTypes,
  type RankServiceType,
} from '@/entities/user';
import {
  findRegisteredUser,
  registerMockUser,
  saveCurrentUser,
  setAuthenticated,
} from './auth';
import { registrationGenders } from './authFormOptions';

type AuthMode = 'login' | 'register';
type AuthFormValues = {
  firstName: string;
  lastName: string;
  middleName: string;
  birthDate: string;
  badgeNumber: string;
  phone: string;
  rankServiceType: RankServiceType;
  uniformService: Exclude<UniformService, 'general'>;
  department: string;
  locationName: string;
  rank: string;
  gender: Exclude<UniformGender, 'unisex'>;
  clothingSize: string;
  height: string;
  shoeSize: string;
  headSize: string;
  email: string;
  password: string;
  confirmPassword: string;
};

function createInitialFormValues(): AuthFormValues {
  return {
    firstName: '',
    lastName: '',
    middleName: '',
    birthDate: '',
    badgeNumber: '',
    phone: '',
    rankServiceType: 'police',
    uniformService: 'expert',
    department: 'Экспертно-криминалистическое подразделение',
    locationName: 'Отдел МВД России по Константиновскому району',
    rank: '',
    gender: 'male',
    clothingSize: '',
    height: '',
    shoeSize: '',
    headSize: '',
    email: '',
    password: '',
    confirmPassword: '',
  };
}

export function useAuthForm(mode: AuthMode) {
  const navigate = useNavigate();
  const [values, setValues] = useState(createInitialFormValues);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const updateField = <Field extends keyof AuthFormValues>(
    field: Field,
    value: AuthFormValues[Field],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const updateRankServiceType = (value: string) => {
    const rankServiceType = rankServiceTypes.find((candidate) => candidate === value);
    if (!rankServiceType) return;

    setValues((current) => ({
      ...current,
      rankServiceType,
      rank: getRankForService(current.rank, rankServiceType),
    }));
  };

  const updateDepartment = (value: string) => {
    const department = departmentOptions.find((option) => option.label === value);
    if (!department) return;

    setValues((current) => ({
      ...current,
      department: department.label,
      uniformService: department.uniformService,
    }));
  };

  const updateRank = (value: string) => {
    if (!getSpecialRankOptions(values.rankServiceType).includes(value)) return;
    updateField('rank', value);
  };

  const updateGender = (value: string) => {
    const gender = registrationGenders.find(([candidate]) => candidate === value)?.[0];
    if (gender) {
      updateField('gender', gender);
    }
  };

  const handleLoginSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!values.badgeNumber.trim() || !values.password) {
      setError('Введите номер жетона и пароль.');
      setSuccessMessage('');
      return;
    }

    const foundUser = findRegisteredUser(values.badgeNumber.trim(), values.password);
    if (!foundUser) {
      setError('Неверный номер жетона или пароль.');
      setSuccessMessage('');
      return;
    }

    saveCurrentUser(foundUser);
    setAuthenticated();
    setError('');
    navigate('/');
  };

  const handleRegisterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const requiredFields = [
      values.lastName.trim(),
      values.firstName.trim(),
      values.birthDate,
      values.badgeNumber.trim(),
      values.phone.trim(),
      values.rankServiceType,
      values.department.trim(),
      values.locationName.trim(),
      values.rank.trim(),
      values.gender,
      values.password,
      values.confirmPassword,
    ];

    if (requiredFields.some((field) => !field)) {
      setError('Заполните обязательные поля: фамилия, имя, дата рождения, номер жетона, служба, подразделение, территориальный орган, номер телефона, звание, пол и пароль.');
      setSuccessMessage('');
      return;
    }

    if (values.password !== values.confirmPassword) {
      setError('Пароли не совпадают.');
      setSuccessMessage('');
      return;
    }

    const height = values.height.trim() ? Number(values.height) : undefined;
    if (height !== undefined && (!Number.isFinite(height) || height < 100 || height > 230)) {
      setError('Укажите рост от 100 до 230 см.');
      setSuccessMessage('');
      return;
    }

    try {
      registerMockUser({
        id: `user-${Date.now()}`,
        badgeNumber: values.badgeNumber.trim(),
        phone: values.phone.trim(),
        email: values.email.trim() || undefined,
        password: values.password,
        identity: {
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          middleName: values.middleName.trim() || undefined,
          birthDate: values.birthDate,
        },
        service: {
          rank: values.rank.trim(),
          rankServiceType: values.rankServiceType,
          department: values.department.trim(),
          locationName: values.locationName.trim(),
          position: 'Сотрудник',
          uniformService: values.uniformService,
          rankGroup: getRankGroupFromSpecialRank(values.rank),
          uniformDuties: [],
          uniformConditions: [],
        },
        measurements: {
          gender: values.gender,
          clothingSize: values.clothingSize.trim() || undefined,
          height,
          shoeSize: values.shoeSize.trim() || undefined,
          headSize: values.headSize.trim() || undefined,
        },
      });
      setError('');
      setSuccessMessage('Регистрация успешно создана. Теперь можно войти в систему.');
      setValues((current) => ({
        ...current,
        firstName: '',
        lastName: '',
        middleName: '',
        birthDate: '',
        badgeNumber: '',
        phone: '',
        rankServiceType: 'police',
        uniformService: 'expert',
        department: 'Экспертно-криминалистическое подразделение',
        locationName: 'Отдел МВД России по Константиновскому району',
        rank: '',
        gender: 'male',
        clothingSize: '',
        height: '',
        shoeSize: '',
        headSize: '',
        email: '',
        password: '',
        confirmPassword: '',
      }));
      navigate('/login');
    } catch (submitError) {
      setSuccessMessage('');
      setError(submitError instanceof Error ? submitError.message : 'Не удалось сохранить регистрацию.');
    }
  };

  const handleSubmit = mode === 'register' ? handleRegisterSubmit : handleLoginSubmit;

  return {
    values,
    updateField,
    updateRankServiceType,
    updateDepartment,
    updateRank,
    updateGender,
    handleSubmit,
    error,
    successMessage,
  };
}
