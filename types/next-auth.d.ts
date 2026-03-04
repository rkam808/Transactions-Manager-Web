import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      apiKey: string;
    } & DefaultSession["user"];
  }

  interface User {
    api_key: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    apiKey: string;
  }
}
