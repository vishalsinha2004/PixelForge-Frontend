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

export interface ScreenshotGenerationPayload {
  screenshot: File;
  project_name?: string;
  additional_instructions?: string;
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

  async generateFromScreenshot(
    payload: ScreenshotGenerationPayload
  ): Promise<Project> {
    const formData = new FormData();
    formData.append('screenshot', payload.screenshot);
    if (payload.project_name) {
      formData.append('project_name', payload.project_name);
    }
    if (payload.additional_instructions) {
      formData.append(
        'additional_instructions',
        payload.additional_instructions
      );
    }

    const { data } = await apiClient.post<Project>(
      '/generation/screenshot/',
      formData,
      {
        timeout: 120000,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return data;
  },
};