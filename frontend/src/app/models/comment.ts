export interface IssueComment {
  id: string;
  issue_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string | null;
  users: {
    id: string;
    name: string;
    avatar_color: string | null;
  };
}
export interface CreateCommentPayload {
  body: string;
}