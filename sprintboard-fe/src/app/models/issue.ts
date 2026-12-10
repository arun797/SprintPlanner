
export interface Issue {
  id: string;
  project_id: string;
  sprint_id: string | null;
  number: number;
  title: string;
  description: string | null;
  type: string;
  status: string;
  priority: string;
  story_points: number | null;
  assignee_id: string | null;
  reporter_id: string;
  backlog_order: number | null;

  users_issues_assignee_idTousers?: {
    id: string;
    name: string;
    avatar_color: string | null;
  } | null;
}
