import { AppUser } from "@/types";
import { getIronSession, IronSessionData, SessionOptions } from "iron-session";
import { cookies } from "next/headers";

export type AppSession = {
  user?: AppUser;
};

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_PASSWORD!,
  cookieName: process.env.SESSION_COOKIE_NAME!,
  cookieOptions: {
    secure: process.env.SESSION_COOKIE_SECURE === "true",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  },
};

export async function getSession() {
  const c = await cookies();
  // @ts-ignore - next/headers cookies type is compatible
  return getIronSession<AppSession>(c, sessionOptions);
}
