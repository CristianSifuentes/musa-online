import { APIResponse } from '@playwright/test';

// What Musa answers, with the shape the test expects.
export const json = async <T>(response: Promise<APIResponse>): Promise<T> => (await (await response).json()) as T;
