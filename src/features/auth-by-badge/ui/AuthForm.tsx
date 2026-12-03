import { Link } from 'react-router-dom';
import { Alert, MenuItem, Stack, TextField, Typography } from '@mui/material';

import {
  clothingSizeOptions,
  departmentOptions,
  getSpecialRankOptions,
  headSizeOptions,
  rankServiceOptions,
  shoeSizeOptions,
} from '@/entities/user';
import { Button, Input } from '@/shared/ui';
import { registrationGenders } from '../model/authFormOptions';
import { useAuthForm } from '../model/useAuthForm';
import { authFormSx } from './AuthForm.styles';

type AuthFormProps = {
  mode?: 'login' | 'register';
};

const defaultLocations = [
  'Отдел МВД России по Константиновскому району',
  'Отдел МВД России по Семикаракорскому району',
  'Отдел МВД России по г. Шахты',
  'ОП № 1',
  'ОП № 2',
  'ОП № 3',
];

export function AuthForm({ mode = 'login' }: AuthFormProps) {
  const {
    values,
    updateField,
    updateRankServiceType,
    updateDepartment,
    updateRank,
    updateGender,
    handleSubmit,
    error,
    successMessage,
  } = useAuthForm(mode);
  const rankOptions = getSpecialRankOptions(values.rankServiceType);

  return (
    <Stack component="form" onSubmit={handleSubmit} spacing={2} sx={authFormSx}>
      {mode === 'register' ? (
        <>
          <Input label="Фамилия" required value={values.lastName} onChange={(event) => updateField('lastName', event.target.value)} />
          <Input label="Имя" required value={values.firstName} onChange={(event) => updateField('firstName', event.target.value)} />
          <Input label="Отчество" value={values.middleName} onChange={(event) => updateField('middleName', event.target.value)} />
          <TextField
            fullWidth
            size="small"
            label="Дата рождения"
            type="date"
            required
            value={values.birthDate}
            slotProps={{ inputLabel: { shrink: true } }}
            onChange={(event) => updateField('birthDate', event.target.value)}
          />
          <Input label="Номер жетона" autoComplete="username" required value={values.badgeNumber} onChange={(event) => updateField('badgeNumber', event.target.value)} />
          <Input label="Номер телефона" required value={values.phone} onChange={(event) => updateField('phone', event.target.value)} />
          <Input
            select
            label="Служба"
            required
            value={values.rankServiceType}
            onChange={(event) => updateRankServiceType(event.target.value)}
          >
            {rankServiceOptions.map(({ value, label }) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </Input>
          <Input
            select
            label="Подразделение"
            required
            value={values.department}
            onChange={(event) => updateDepartment(event.target.value)}
          >
            {departmentOptions.map((option) => (
              <MenuItem key={option.label} value={option.label}>
                {option.label}
              </MenuItem>
            ))}
          </Input>
          <Input
            select
            label="Территориальный орган"
            required
            value={values.locationName}
            onChange={(event) => updateField('locationName', event.target.value)}
          >
            {defaultLocations.map((location) => (
              <MenuItem key={location} value={location}>
                {location}
              </MenuItem>
            ))}
          </Input>
          <Input
            select
            label="Звание"
            required
            value={values.rank}
            onChange={(event) => updateRank(event.target.value)}
          >
            {rankOptions.map((rank) => (
              <MenuItem key={rank} value={rank}>{rank}</MenuItem>
            ))}
          </Input>
          <Input
            select
            label="Пол"
            required
            value={values.gender}
            onChange={(event) => updateGender(event.target.value)}
          >
            {registrationGenders.map(([value, label]) => (
              <MenuItem key={value} value={value}>{label}</MenuItem>
            ))}
          </Input>
          <Input
            select
            label="Размер одежды"
            value={values.clothingSize}
            onChange={(event) => updateField('clothingSize', event.target.value)}
          >
            {clothingSizeOptions.map((size) => (
              <MenuItem key={size} value={size}>{size}</MenuItem>
            ))}
          </Input>
          <TextField
            fullWidth
            size="small"
            label="Рост (см)"
            type="number"
            value={values.height}
            slotProps={{ htmlInput: { min: 100, max: 230, step: 1 } }}
            onChange={(event) => updateField('height', event.target.value)}
          />
          <Input
            select
            label="Размер обуви"
            value={values.shoeSize}
            onChange={(event) => updateField('shoeSize', event.target.value)}
          >
            {shoeSizeOptions.map((size) => (
              <MenuItem key={size} value={size}>{size}</MenuItem>
            ))}
          </Input>
          <Input
            select
            label="Размер головного убора"
            value={values.headSize}
            onChange={(event) => updateField('headSize', event.target.value)}
          >
            {headSizeOptions.map((size) => (
              <MenuItem key={size} value={size}>{size}</MenuItem>
            ))}
          </Input>
          <Input label="Email" type="email" autoComplete="email" value={values.email} onChange={(event) => updateField('email', event.target.value)} />
        </>
      ) : (
        <Input label="Номер жетона" autoComplete="username" required value={values.badgeNumber} onChange={(event) => updateField('badgeNumber', event.target.value)} />
      )}
      <Input label="Пароль" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required value={values.password} onChange={(event) => updateField('password', event.target.value)} />
      {mode === 'register' ? (
        <Input label="Подтверждение пароля" type="password" autoComplete="new-password" required value={values.confirmPassword} onChange={(event) => updateField('confirmPassword', event.target.value)} />
      ) : null}
      {error ? <Alert role="alert" severity="error">{error}</Alert> : null}
      {successMessage ? <Alert severity="success">{successMessage}</Alert> : null}
      <Button type="submit" fullWidth>{mode === 'register' ? 'Создать аккаунт' : 'Войти'}</Button>
      {mode === 'login' ? (
        <Typography variant="body2" color="text.secondary" align="center">
          Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </Typography>
      ) : (
        <Typography variant="body2" color="text.secondary" align="center">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </Typography>
      )}
    </Stack>
  );
}
