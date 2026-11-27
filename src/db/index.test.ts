import { describe, expect, it } from "vitest";
import { isNeonDatabaseUrl } from "./index";

describe("Dual-Driver Database URL Detection (Neon vs InstaBox TCP)", () => {
  it("mendeteksi URL Neon Serverless PostgreSQL", () => {
    expect(isNeonDatabaseUrl("postgresql://user:pass@ep-cool-123-pooler.ap-southeast-1.aws.neon.tech/nexora")).toBe(
      true,
    );
    expect(isNeonDatabaseUrl("postgres://user:pass@ep-cool-123.us-east-2.aws.neon.tech/nexora?sslmode=require")).toBe(
      true,
    );
  });

  it("mendeteksi URL PostgreSQL TCP standar (InstaBox port-forward / Docker)", () => {
    expect(isNeonDatabaseUrl("postgresql://nexora:secret@127.0.0.1:5432/nexora")).toBe(false);
    expect(isNeonDatabaseUrl("postgresql://nexora:secret@localhost:5432/nexora")).toBe(false);
    expect(isNeonDatabaseUrl("postgresql://nexora:secret@10.0.0.5:5432/nexora")).toBe(false);
  });
});
