export interface Attachment {
  id: string;
  issue_id: string;
  uploaded_by: string;
  file_name: string;
  file_type: string;
  file_size: number;
  created_at: string;
  users: {
    id: string;
    name: string;
    avatar_color: string | null;
  };
}