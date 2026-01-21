export interface BaseEntity<ID = string> {
  id: ID;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

export interface OwnedEntity<ID = string, OwnerID = string> extends BaseEntity<ID> {
  ownerId: OwnerID;
}

export interface OrderedEntity<ID = string> extends BaseEntity<ID> {
  order: number;
}

export interface StatefulEntity<ID = string, State extends string = string>
  extends BaseEntity<ID> {
  state: State;
  stateHistory: StateTransition<State>[];
}

interface StateTransition<State> {
  from: State;
  to: State;
  timestamp: Date;
  actorId: string;
}

export type ViewModel<T extends BaseEntity> = Omit<T, 'id' | 'version'> & {
  _meta: {
    isLoading: boolean;
    isSelected?: boolean;
    error?: string;
  };
}

export type UpdateModel<T extends BaseEntity> = Partial<Omit<T, keyof BaseEntity>>;