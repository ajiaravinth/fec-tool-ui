import "iron-session";
import { AppUser } from "./user";

declare module "iron-session" {
  interface IronSessionData {
    user?: AppUser;
  }
}
