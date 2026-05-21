// KingsChat OAuth and API type definitions.

export interface KingschatProfile {
  id: string;
  email: string;
  name: string;
  username: string;
  avatar?: string;
  verified?: boolean;
  is_email_verified?: boolean;
  phoneNumber?: string;
  country?: string;
  language?: string;
}

export interface KingschatTokens {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

// Extend NextAuth types so session.user.kingsChatId is typed.
declare module "next-auth" {
  interface User {
    kingsChatId?: string;
    kingsChatUsername?: string;
    kingsChatConnected?: boolean;
  }

  interface Session {
    user: User & {
      kingsChatId?: string;
      kingsChatUsername?: string;
      kingsChatConnected?: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    kingsChatId?: string;
    kingsChatUsername?: string;
    kingsChatAccessToken?: string;
    kingsChatRefreshToken?: string;
    kingsChatTokenExpires?: number;
  }
}
