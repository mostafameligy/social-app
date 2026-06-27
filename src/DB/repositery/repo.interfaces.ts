import { IUser } from "../../common";

export interface IfindOne<TRowDocs> {
  filter: Partial<TRowDocs>;
  select?: string | Record<string, 0 | 1>;
}