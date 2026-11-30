import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { api, withQuery } from '@/lib/apiClient';
import { qk } from '@/lib/queryKeys';
import type {
  BasicInfoInput,
  CareerInput,
  MyProfileDto,
  PersonalInput,
  PreferencesInput,
  SignedUrlDto,
  UpdatePhotoInput,
} from '@/shared';

const fileForm = (file: File) => {
  const fd = new FormData();
  fd.append('file', file);
  return fd;
};

export const profileApi = {
  me: () => api<MyProfileDto>('/profile/me'),
  saveBasic: (body: BasicInfoInput) => api<MyProfileDto>('/profile/me/basic', { method: 'PUT', body }),
  saveCareer: (body: CareerInput) => api<MyProfileDto>('/profile/me/career', { method: 'PUT', body }),
  savePersonal: (body: PersonalInput) => api<MyProfileDto>('/profile/me/personal', { method: 'PUT', body }),
  savePreferences: (body: PreferencesInput) => api<MyProfileDto>('/profile/me/preferences', { method: 'PUT', body }),
  uploadPhoto: (file: File) => api<MyProfileDto>('/profile/me/photos', { method: 'POST', body: fileForm(file) }),
  updatePhoto: (id: string, body: UpdatePhotoInput) =>
    api<MyProfileDto>(`/profile/me/photos/${encodeURIComponent(id)}`, { method: 'PATCH', body }),
  deletePhoto: (id: string) => api<MyProfileDto>(`/profile/me/photos/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  uploadBiodata: (file: File) => api<MyProfileDto>('/profile/me/biodata', { method: 'PUT', body: fileForm(file) }),
  deleteBiodata: () => api<MyProfileDto>('/profile/me/biodata', { method: 'DELETE' }),
  biodataUrl: (disposition: 'inline' | 'attachment' = 'inline') =>
    api<SignedUrlDto>(withQuery('/profile/me/biodata/url', { disposition })),
};

export function useMyProfile() {
  return useQuery({ queryKey: qk.myProfile, queryFn: profileApi.me });
}

/** Every profile mutation returns the fresh MyProfileDto: write it straight into the cache. */
export function useApplyProfile() {
  const queryClient = useQueryClient();
  return useCallback(
    (profile: MyProfileDto) => {
      queryClient.setQueryData(qk.myProfile, profile);
      void queryClient.invalidateQueries({ queryKey: qk.dashboard });
    },
    [queryClient],
  );
}
