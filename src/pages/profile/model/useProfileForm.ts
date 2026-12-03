import { useState } from 'react';

import {
  departmentOptions,
  getDepartmentOption,
  getRankForService,
  getRankGroupFromSpecialRank,
  getRankServiceType,
  getSpecialRankOptions,
  mockUser,
  rankServiceTypes,
  type User,
} from '@/entities/user';
import { getCurrentUser, saveCurrentUser } from '@/features/auth-by-badge';
import { profileGenderOptions } from './profileOptions';

type EditableIdentityField = 'firstName' | 'lastName' | 'middleName';
type EditableServiceField = 'locationName';
type EditableMeasurementField = 'clothingSize' | 'shoeSize' | 'headSize';

export function useProfileForm() {
  const [user, setUser] = useState<User>(() => {
    const currentUser = getCurrentUser();
    const rankServiceType = getRankServiceType(
      currentUser.service.rankServiceType,
      currentUser.service.rank,
    );
    const department = getDepartmentOption(
      currentUser.service.department,
      currentUser.service.uniformService,
      currentUser.service.position,
    );
    const rank = getRankForService(currentUser.service.rank, rankServiceType);

    return {
      ...currentUser,
      service: {
        ...currentUser.service,
        rankServiceType,
        rank,
        rankGroup: getRankGroupFromSpecialRank(rank),
        department: department.label,
        uniformService: department.uniformService,
      },
    };
  });
  const [editMode, setEditMode] = useState(false);
  const [message, setMessage] = useState('');

  const handleFieldChange = (field: 'badgeNumber' | 'phone', value: string) => {
    setUser((currentUser) => ({
      ...currentUser,
      [field]: value,
    }));
  };

  const handleIdentityChange = (field: EditableIdentityField, value: string) => {
    setUser((currentUser) => ({
      ...currentUser,
      identity: {
        ...currentUser.identity,
        [field]: value,
      },
    }));
  };

  const handleServiceChange = (field: EditableServiceField, value: string) => {
    setUser((currentUser) => ({
      ...currentUser,
      service: {
        ...currentUser.service,
        [field]: value,
      },
    }));
  };

  const handleDepartmentChange = (value: string) => {
    const department = departmentOptions.find((option) => option.label === value);
    if (!department) return;

    setUser((currentUser) => ({
      ...currentUser,
      service: {
        ...currentUser.service,
        department: department.label,
        uniformService: department.uniformService,
      },
    }));
  };

  const handleRankServiceTypeChange = (value: string) => {
    const rankServiceType = rankServiceTypes.find((candidate) => candidate === value);
    if (!rankServiceType) return;

    setUser((currentUser) => {
      const rank = getRankForService(currentUser.service.rank, rankServiceType);
      return {
        ...currentUser,
        service: {
          ...currentUser.service,
          rankServiceType,
          rank,
          rankGroup: getRankGroupFromSpecialRank(rank),
        },
      };
    });
  };

  const handleRankChange = (value: string) => {
    const rankServiceType = getRankServiceType(
      user.service.rankServiceType,
      user.service.rank,
    );
    if (!getSpecialRankOptions(rankServiceType).includes(value)) return;

    setUser((currentUser) => ({
      ...currentUser,
      service: {
        ...currentUser.service,
        rank: value,
        rankGroup: getRankGroupFromSpecialRank(value),
      },
    }));
  };

  const handleMeasurementChange = (field: EditableMeasurementField, value: string) => {
    setUser((currentUser) => ({
      ...currentUser,
      measurements: {
        ...currentUser.measurements,
        [field]: value || undefined,
      },
    }));
  };

  const handleHeightChange = (value: string) => {
    const height = value === '' ? undefined : Number(value);
    if (height !== undefined && !Number.isFinite(height)) return;

    setUser((currentUser) => ({
      ...currentUser,
      measurements: { ...currentUser.measurements, height },
    }));
  };

  const handleGenderChange = (value: string) => {
    const gender = profileGenderOptions.find(([candidate]) => candidate === value)?.[0];
    if (!gender) return;

    setUser((currentUser) => ({
      ...currentUser,
      measurements: { ...currentUser.measurements, gender },
    }));
  };

  const handleStartEdit = () => setEditMode(true);
  const handleCancelEdit = () => setEditMode(false);

  const handleSave = () => {
    const nextUser: User = {
      ...user,
      id: user.id || mockUser.id,
      badgeNumber: user.badgeNumber.trim(),
      phone: user.phone.trim(),
      identity: {
        ...user.identity,
        firstName: user.identity.firstName.trim(),
        lastName: user.identity.lastName.trim(),
        middleName: user.identity.middleName?.trim() || undefined,
      },
      service: {
        ...user.service,
        department: user.service.department.trim(),
        locationName: user.service.locationName?.trim() || undefined,
        rank: user.service.rank?.trim(),
      },
    };

    saveCurrentUser(nextUser);
    setUser(nextUser);
    setEditMode(false);
    setMessage('Профиль успешно обновлён.');
  };

  return {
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
  };
}
