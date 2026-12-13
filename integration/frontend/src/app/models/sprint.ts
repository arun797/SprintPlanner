
export interface SprintIssue {
  id: string;
  project_id: string;
  sprint_id: string | null;
  number: number;
  title: string;
  description: string;
  type: string;
  status: string;
  priority: string;
  story_points: number;
  assignee_id: string | null;
  reporter_id: string | null;
  backlog_order: number;
  created_at: string;
  updated_at: string;
}

export interface SprintProject {
  id: string;
  name: string;
  key: string;
  description: string;
  owner_id: string;
  next_issue_number: number;
  created_at: string;
}

export interface Sprint {
  id: string;
  project_id: string;
  name: string;
  goal: string | null;
  start_date: string;
  end_date: string;
  state: 'PLANNED' | 'ACTIVE' | 'COMPLETED';
  completed_at: string | null;
  created_at: string;

  issueCount: number;
  totalStoryPoints: number;

  projects: SprintProject | null;
  issues: SprintIssue[];
}
