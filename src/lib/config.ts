import type { StringValue } from "ms";

type DBConfig = {
  readonly URL: string;
};

type JWTConfig = {
  readonly SECRET: string;
  readonly EXPIRES_IN: StringValue;
};

type Config = {
  readonly db: DBConfig;
  readonly jwt: JWTConfig;
};

export const config: Config = {
  db: {
    URL: process.env.DB_URL || "",
  },
  jwt: {
    SECRET: process.env.JWT_SECRET || "secret",
    EXPIRES_IN: (process.env.JWT_EXPIRES_IN as StringValue) || "1h",
  },
};
