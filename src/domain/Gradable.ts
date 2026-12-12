export interface Gradable<T> {
  grade(response: T): number | undefined;
}
