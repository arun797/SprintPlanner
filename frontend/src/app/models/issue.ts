export interface IssueUser {
  id: string;
  name: string;
  avatar_color: string | null;
}

export interface Issue {
  id: string;
  project_id: string;
  sprint_id: string | null;

  number: number;
  key: string;
  title: string;
  description: string | null;

  type: 'STORY' | 'TASK' | 'BUG';

  status: 'TODO' | 'IN_PROGRESS' | 'DONE';

  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

  story_points: number | null;

  assignee_id: string | null;
  reporter_id: string;

  backlog_order: number | null;

  created_at: string | null;
  updated_at: string | null;

  project: {
    id: string;
    key: string;
    name: string;
  };

  assignee: IssueUser | null;

  reporter: IssueUser;

  sprint: {
    id: string;
    name: string;
    state: string;
  } | null;

  // Intern C assignee relationship
  users_issues_assignee_idTousers?: IssueUser | null;
}

export interface CreateIssuePayload {
  title: string;
  description: string | null;
  type: 'STORY' | 'TASK' | 'BUG';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  story_points: number | null;
  assignee_id: string | null;
}

export interface UpdateIssuePayload {
  title?: string;
  description?: string | null;
  type?: 'STORY' | 'TASK' | 'BUG';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status?: 'TODO' | 'IN_PROGRESS' | 'DONE';
  story_points?: number | null;
  assignee_id?: string | null;

  // Sprint assignment
  sprint_id?: string | null;
}