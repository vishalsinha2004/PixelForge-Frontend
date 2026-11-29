import { apiClient } from './api';
import type { Project } from '../types/project';

export interface DescriptionGenerationPayload {
  project_name?: string;
  description: string;
  category?: string;
  style?: string;
  primary_color?: string;
  secondary_color?: string;
  responsive?: boolean;
  additional_requirements?: string;
}

export const generationApi = {
  async generateFromDescription(
    payload: DescriptionGenerationPayload
  ): Promise<Project> {
    const { data } = await apiClient.post<Project>(
      '/generation/description/',
      payload,
      { timeout: 120000 }
    );
    return data;
  },
};