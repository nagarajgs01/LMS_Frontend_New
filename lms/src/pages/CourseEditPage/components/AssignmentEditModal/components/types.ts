export type BlockType = 'file' | 'text' | 'image';

export interface Block {
  id: string;
  type: BlockType;
  content: any;
  name?: string;
  size?: string;
  mime?: string;
  src?: string;
  fileId?: string;
  blockIndex?: number;
}