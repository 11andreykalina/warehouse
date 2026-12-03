import { Alert, MenuItem, Stack, TextField } from '@mui/material';

import {
  clothingSizeOptions,
  departmentOptions,
  getRankServiceType,
  getSpecialRankOptions,
  headSizeOptions,
  rankServiceOptions,
  shoeSizeOptions,
  UserCard,
} from '@/entities/user';
import { Button, Input, PageStack, SectionHeading } from '@/shared/ui';
import { useProfileForm } from '../model/useProfileForm';
import { profileGenderOptions } from '../model/profileOptions';
import { profileActionSx } from './ProfilePage.styles';

const defaultLocations = [
  'Отдел МВД России по Константиновскому району',
  'Отдел МВД России по Семикаракорскому району',
  'Отдел МВД России по г. Шахты',
  'ОП № 1',
  'ОП № 2',
  'ОП № 3',
];

export function ProfilePage() {
  const {
    user,
    editMode,
    message,
    handleStartEdit,
    handleCancelEdit,
    handleFieldChange,
    handleIdentityChange,
    handleServiceChange,
    handleDepartmentChange,
    handleRankServiceTypeChange,
    handleRankChange,
    handleMeasurementChange,
    handleHeightChange,
    handleGenderChange,
    handleSave,
  } = useProfileForm();
  const rankServiceType = getRankServiceType(user.service.rankServiceType, user.service.rank);
  const rankOptions = getSpecialRankOptions(rankServiceType);
  const clothingSize = user.measurements.clothingSize?.match(/^(\d+)/)?.[1] ?? '';

  return (
    <PageStack>
      <SectionHeading eyebrow="Учётная запись" title="Профиль сотрудника" />
      <UserCard user={user} />
      {message ? <Alert severity="success">{message}</Alert> : null}
      {!editMode ? (
        <Button variant="secondary" sx={profileActionSx} onClick={handleStartEdit}>
          Редактировать профиль
        </Button>
      ) : (
        <Stack spacing={2}>
          <Input label="Фамилия" value={user.identity.lastName} onChange={(event) => handleIdentityChange('lastName', event.target.value)} />
          <Input label="Имя" value={user.identity.firstName} onChange={(event) => handleIdentityChange('firstName', event.target.value)} />
          <Input label="Отчество" value={user.identity.middleName ?? ''} onChange={(event) => handleIdentityChange('middleName', event.target.value)} />
          <TextField
            fullWidth
            size="small"
            label="Дата рождения"
            value={user.identity.birthDate ?? ''}
            slotProps={{ inputLabel: { shrink: !!user.identity.birthDate } }}
            disabled
          />
          <Input label="Номер жетона" value={user.badgeNumber} onChange={(event) => handleFieldChange('badgeNumber', event.target.value)} />
          <Input label="Номер телефона" value={user.phone} onChange={(event) => handleFieldChange('phone', event.target.value)} />
          <Input select label="Служба" value={rankServiceType} onChange={(event) => handleRankServiceTypeChange(event.target.value)}>
            {rankServiceOptions.map(({ value, label }) => (
              <MenuItem key={value} value={value}>{label}</MenuItem>
            ))}
          </Input>
          <Input select label="Подразделение" value={user.service.department} onChange={(event) => handleDepartmentChange(event.target.value)}>
            {departmentOptions.map((option) => (
              <MenuItem key={option.label} value={option.label}>{option.label}</MenuItem>
            ))}
          </Input>
          <Input select label="Территориальный орган" value={user.service.locationName ?? defaultLocations[0]} onChange={(event) => handleServiceChange('locationName', event.target.value)}>
            {defaultLocations.map((location) => (
              <MenuItem key={location} value={location}>{location}</MenuItem>
            ))}
          </Input>
          <Input select label="Звание" value={user.service.rank ?? ''} onChange={(event) => handleRankChange(event.target.value)}>
            {rankOptions.map((rank) => (
              <MenuItem key={rank} value={rank}>{rank}</MenuItem>
            ))}
          </Input>
          <Input select label="Пол" value={user.measurements.gender ?? 'male'} onChange={(event) => handleGenderChange(event.target.value)}>
            {profileGenderOptions.map(([value, label]) => (
              <MenuItem key={value} value={value}>{label}</MenuItem>
            ))}
          </Input>
          <Input select label="Размер одежды" value={clothingSize} onChange={(event) => handleMeasurementChange('clothingSize', event.target.value)}>
            {clothingSizeOptions.map((size) => (
              <MenuItem key={size} value={size}>{size}</MenuItem>
            ))}
          </Input>
          <TextField
            fullWidth
            size="small"
            label="Рост (см)"
            type="number"
            value={user.measurements.height ?? ''}
            slotProps={{ htmlInput: { min: 100, max: 230, step: 1 } }}
            onChange={(event) => handleHeightChange(event.target.value)}
          />
          <Input select label="Размер обуви" value={user.measurements.shoeSize ?? ''} onChange={(event) => handleMeasurementChange('shoeSize', event.target.value)}>
            {shoeSizeOptions.map((size) => (
              <MenuItem key={size} value={size}>{size}</MenuItem>
            ))}
          </Input>
          <Input select label="Размер головного убора" value={user.measurements.headSize ?? ''} onChange={(event) => handleMeasurementChange('headSize', event.target.value)}>
            {headSizeOptions.map((size) => (
              <MenuItem key={size} value={size}>{size}</MenuItem>
            ))}
          </Input>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button variant="primary" onClick={handleSave}>Сохранить</Button>
            <Button variant="secondary" onClick={handleCancelEdit}>Отмена</Button>
          </Stack>
        </Stack>
      )}
    </PageStack>
  );
}
