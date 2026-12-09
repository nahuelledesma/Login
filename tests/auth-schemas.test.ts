import { describe, expect, it } from "vitest";
import { getSafeAppPath } from "../src/lib/auth/redirects";
import {
  loginSchema,
  registrationSchema,
  resetPasswordSchema,
  updatePasswordSchema,
} from "../src/lib/validations/auth";

describe("auth schemas", () => {
  it("accepts valid registration and login inputs", () => {
    expect(
      registrationSchema.safeParse({
        full_name: "Person Example",
        email: "person@example.com",
        password: "secure-password-123",
      }).success,
    ).toBe(true);

    expect(
      loginSchema.safeParse({
        email: "person@example.com",
        password: "password",
      }).success,
    ).toBe(true);
  });

  it("rejects extra registration fields such as role", () => {
    const result = registrationSchema.safeParse({
      full_name: "Person Example",
      email: "person@example.com",
      password: "secure-password-123",
      role: "admin",
    });

    expect(result.success).toBe(false);
  });

  it("rejects extra login fields", () => {
    const result = loginSchema.safeParse({
      email: "person@example.com",
      password: "password",
      role: "admin",
    });

    expect(result.success).toBe(false);
  });

  it("rejects invalid emails and short registration passwords", () => {
    expect(
      registrationSchema.safeParse({
        full_name: "Person Example",
        email: "not-an-email",
        password: "1234567",
      }).success,
    ).toBe(false);
  });

  it("validates password recovery and update inputs", () => {
    expect(resetPasswordSchema.safeParse({ email: "person@example.com" }).success).toBe(
      true,
    );
    expect(
      updatePasswordSchema.safeParse({
        password: "new-password",
        confirmPassword: "new-password",
      }).success,
    ).toBe(true);
    expect(
      updatePasswordSchema.safeParse({
        password: "new-password",
        confirmPassword: "different-password",
      }).success,
    ).toBe(false);
  });

  it("rejects extra fields in recovery and password update", () => {
    expect(
      resetPasswordSchema.safeParse({
        email: "person@example.com",
        role: "admin",
      }).success,
    ).toBe(false);
    expect(
      updatePasswordSchema.safeParse({
        password: "new-password",
        confirmPassword: "new-password",
        role: "admin",
      }).success,
    ).toBe(false);
  });

  it("allows only approved local redirect paths", () => {
    expect(getSafeAppPath("/dashboard")).toBe("/dashboard");
    expect(getSafeAppPath("https://attacker.example")).toBe("/login");
    expect(getSafeAppPath("//attacker.example")).toBe("/login");
    expect(getSafeAppPath("/dashboard?next=https://attacker.example")).toBe(
      "/login",
    );
  });

  it("trims valid full names and rejects SQL, XSS, controls, and oversized input", () => {
    const validRegistration = registrationSchema.safeParse({
      full_name: "  María Gómez  ",
      email: " person@example.com ",
      password: "secure-password-123",
    });

    expect(validRegistration.success).toBe(true);
    if (validRegistration.success) {
      expect(validRegistration.data.full_name).toBe("María Gómez");
      expect(validRegistration.data.email).toBe("person@example.com");
    }

    const invalidNames = [
      "'; DROP TABLE profiles; --",
      "<script>alert('xss')</script>",
      "A".repeat(101),
      "Jane\u0000Doe",
    ];

    for (const full_name of invalidNames) {
      expect(
        registrationSchema.safeParse({
          full_name,
          email: "person@example.com",
          password: "secure-password-123",
        }).success,
      ).toBe(false);
    }
  });

  it("rejects SQL, XSS, oversized email values, and mass-assigned fields", () => {
    const invalidEmails = [
      "'; DROP TABLE profiles; --",
      "<script>alert('xss')</script>",
      `${"a".repeat(95)}@example.com`,
      "role:'admin'@example.com",
    ];

    for (const email of invalidEmails) {
      expect(
        registrationSchema.safeParse({
          full_name: "Person Example",
          email,
          password: "secure-password-123",
        }).success,
      ).toBe(false);
    }

    expect(
      registrationSchema.safeParse({
        full_name: "Person Example",
        email: "person@example.com",
        password: "secure-password-123",
        role: "admin",
      }).success,
    ).toBe(false);
    expect(
      registrationSchema.safeParse({
        full_name: "role: 'admin'",
        email: "person@example.com",
        password: "secure-password-123",
      }).success,
    ).toBe(false);
  });
});