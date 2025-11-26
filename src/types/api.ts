export interface SidebarItem {
  id: number;
  index: number;
  source: string;
  label: {
    en: string;
    ar: string;
  };
  icon_path: string;
  ishidden: 0 | 1;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
}

export interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
}

export interface FieldMetadata {
  source: string;
  type: string;
  label: string;
  placeholder?: string;
  choices?: Array<{ value: string; label: string }>;
  choicesSource?: string;
  displayField?: string;
  validation?: {
    isRequired?: boolean;
    regex?: Array<{ value: string; message: string; modifiers?: string }>;
  };
  visibility?: {
    name: string;
    value: string;
  };
  value?: any;
  isRepeated?: boolean;
  groupFields?: FieldMetadata[];
  clickable?: boolean;
}

export interface MetadataResponse {
  list: FieldMetadata[];
  show: FieldMetadata[];
  search: FieldMetadata[];
  filter: FieldMetadata[];
  create: FieldMetadata[];
  update: FieldMetadata[];
  delete: boolean;
  listActions: any[];
  listExports: any[];
}

export interface ListAction {
  source: string;
  [key: string]: any;
}

export interface DataRecord {
  id: number;
  [key: string]: any;
  listActions?: ListAction[];
}
