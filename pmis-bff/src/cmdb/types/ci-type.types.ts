export type AttributeNodeType = "GROUP" | "FIELD";

export type AttributeDataType =
  | "STRING"
  | "NUMBER"
  | "BOOLEAN"
  | "DATE"
  | "DATETIME"
  | "OBJECT"
  | "ARRAY"
  | "REFERENCE";

export interface CiTypeResponse {
  id: number;
  code: string;
  name: string;
  parentId: number | null;
  description: string | null;
  assignable: boolean;
  enabled: boolean;
  sortOrder: number;
}

export interface CreateCiTypeRequest {
  code: string;
  name: string;
  parentId?: number | null;
  description?: string | null;
  assignable: boolean;
  sortOrder?: number;
}

export interface UpdateCiTypeRequest {
  name: string;
  parentId?: number | null;
  description?: string | null;
  assignable: boolean;
  sortOrder: number;
}

export interface CiAttributeDefinitionResponse {
  id: number;
  parentId: number | null;
  ciTypeId: number | null;
  attributeKey: string;
  displayName: string;
  nodeType: AttributeNodeType;
  dataType: AttributeDataType | null;
  referenceType: string | null;
  displayFormat: string | null;
  displayOrder: number | null;
  enabled: boolean;
  description: string | null;
  children: CiAttributeDefinitionResponse[];
}