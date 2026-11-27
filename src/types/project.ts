export interface ProjectVersion {
  id: string;
  version_number: number;
  html_content: string;
  css_content: string;
  js_content: string;
  prompt_used: string | null;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  version_count: number;
  latest_version: ProjectVersion | null;
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
}

export interface SaveVersionPayload {
  html_content: string;
  css_content: string;
  js_content: string;
  prompt_used?: string;
}