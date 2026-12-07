import { apiClient } from './api';
import type {
  AIEditPayload,
  AIEditResponse,
  CreateProjectPayload,
  Project,
  ProjectVersion,
  SaveVersionPayload,
} from '../types/project';

function extractDownloadFilename(
  contentDisposition: string | undefined,
  fallbackName: string
): string {
  if (contentDisposition) {
    const match = contentDisposition.match(/filename="?([^"]+)"?/i);
    if (match?.[1]) {
      return match[1];
    }
  }
  const slug =
    fallbackName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'pixelforge-project';
  return `${slug}.zip`;
}

export const projectsApi = {
  async list(): Promise<Project[]> {
    const { data } = await apiClient.get<Project[]>('/projects/');
    return data;
  },

  async get(id: string): Promise<Project> {
    const { data } = await apiClient.get<Project>(`/projects/${id}/`);
    return data;
  },

  async create(payload: CreateProjectPayload): Promise<Project> {
    const { data } = await apiClient.post<Project>('/projects/', payload);
    return data;
  },

  async update(
    id: string,
    payload: Partial<CreateProjectPayload>
  ): Promise<Project> {
    const { data } = await apiClient.patch<Project>(
      `/projects/${id}/`,
      payload
    );
    return data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/projects/${id}/`);
  },

  async saveVersion(
    id: string,
    payload: SaveVersionPayload
  ): Promise<ProjectVersion> {
    const { data } = await apiClient.post<ProjectVersion>(
      `/projects/${id}/save/`,
      payload
    );
    return data;
  },

  async listVersions(id: string): Promise<ProjectVersion[]> {
    const { data } = await apiClient.get<ProjectVersion[]>(
      `/projects/${id}/versions/`
    );
    return data;
  },

  async restoreVersion(
    projectId: string,
    versionId: string
  ): Promise<ProjectVersion> {
    const { data } = await apiClient.post<ProjectVersion>(
      `/projects/${projectId}/versions/${versionId}/restore/`
    );
    return data;
  },

  async aiEdit(id: string, payload: AIEditPayload): Promise<AIEditResponse> {
    const { data } = await apiClient.post<AIEditResponse>(
      `/projects/${id}/edit/`,
      payload,
      { timeout: 120000 }
    );
    return data;
  },

  async exportZip(
    id: string,
    fallbackProjectName: string
  ): Promise<{ blob: Blob; filename: string }> {
    const response = await apiClient.post<Blob>(
      `/projects/${id}/export/`,
      null,
      { responseType: 'blob' }
    );
    const filename = extractDownloadFilename(
      response.headers['content-disposition'],
      fallbackProjectName
    );
    return { blob: response.data, filename };
  },

  async importZip(payload: {
    archive: File;
    name?: string;
    description?: string;
  }): Promise<Project> {
    const formData = new FormData();
    formData.append('archive', payload.archive);
    if (payload.name?.trim()) {
      formData.append('name', payload.name.trim());
    }
    if (payload.description?.trim()) {
      formData.append('description', payload.description.trim());
    }

    const { data } = await apiClient.post<Project>(
      '/projects/import/',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return data;
  },
};