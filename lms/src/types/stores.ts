export interface LoadableStore<TData> {
  load: (data: TData) => void;
}