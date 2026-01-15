export interface Assignment {
  id?: string | number;
  title: string;
  dueTime: string;
  type: string;
  contents: any[];
  status?: string;
  weekLabel?: string;
  isGroup?: boolean;
}