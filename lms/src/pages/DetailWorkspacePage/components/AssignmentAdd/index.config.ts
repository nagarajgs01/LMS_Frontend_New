import { DetailWorkspaceConfig } from "../../types";
import { AssignmentEdit } from "../AssignmentEdit";
import { useAssignmentEditStore } from "../../stores/useAssignmentEditStore";
import { DEFAULT_ASSIGNMENT_BASE } from "../../constants";

export interface AssignmentAddQuery {
  unitId: number;
}

export const AssignmentAddConfig: DetailWorkspaceConfig<"teacher-assignment-add"> = {
    type: "teacher-assignment-add",
    component: AssignmentEdit,
    store: useAssignmentEditStore,
    queryFn: () => async () => null,
    queryKey: (query) => ["assignment-add", query.unitId],
  };
  