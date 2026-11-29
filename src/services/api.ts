import axios from 'axios';
import type { AuthUserInterface, BandInterface, ReviewInterface, ReviewPayloadInterface, AccountInformationInterface,
  CredentialsInterface
 } from '../types';

/** Where our API lives. Exported so the tests use the same address. */
export const LOCAL_SERVER_URL =
  import.meta.env.VITE_LOCAL_SERVER_URL || 'http://localhost:3001';

// Adds the token to every request, so no call can forget it.
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  signup: (account: AccountInformationInterface) =>
    axios.post<AuthUserInterface>(`${LOCAL_SERVER_URL}/auth/signup`, account),
  login: (credentials: CredentialsInterface) =>
    axios.post<{ authToken: string }>(`${LOCAL_SERVER_URL}/auth/login`, credentials),
  /** Asks the server whether the stored token is still valid, and for whom. */
  verify: () => axios.get<AuthUserInterface>(`${LOCAL_SERVER_URL}/auth/verify`),
};

/** What we send to create or update a band (the server sets id, source and createdBy). */
export type BandPayload = Omit<BandInterface, 'id' | 'source' | 'musicBrainzId' | 'createdBy'>;

export const bandsAPI = {
  getAll: () => axios.get<BandInterface[]>(`${LOCAL_SERVER_URL}/bands`),
  getOne: (id: string) => axios.get<BandInterface>(`${LOCAL_SERVER_URL}/bands/${id}`),
  create: (band: BandPayload) => axios.post<BandInterface>(`${LOCAL_SERVER_URL}/bands`, band),
  update: (id: string, band: BandPayload) =>
    axios.put<BandInterface>(`${LOCAL_SERVER_URL}/bands/${id}`, band),
  delete: (id: string) => axios.delete<void>(`${LOCAL_SERVER_URL}/bands/${id}`),
};

// Reviews: reading is public, writing needs an account, editing needs to be the author.
export const reviewsAPI = {
  /** One band's reviews, newest first. */
  forBand: (bandId: string) =>
    axios.get<ReviewInterface[]>(`${LOCAL_SERVER_URL}/reviews`, { params: { band: bandId } }),
  /** Every review on the site, newest first. */
  getAll: () => axios.get<ReviewInterface[]>(`${LOCAL_SERVER_URL}/reviews`),
  create: (review: ReviewPayloadInterface) =>
    axios.post<ReviewInterface>(`${LOCAL_SERVER_URL}/reviews`, review),
  update: (id: string, review: Partial<ReviewPayloadInterface>) =>
    axios.put<ReviewInterface>(`${LOCAL_SERVER_URL}/reviews/${id}`, review),
  delete: (id: string) => axios.delete<void>(`${LOCAL_SERVER_URL}/reviews/${id}`),
};
/** Every band in the encyclopedia, newest first. */
export const getAllBands = async (): Promise<BandInterface[]> => {
  const { data } = await bandsAPI.getAll();
  return data;
};
