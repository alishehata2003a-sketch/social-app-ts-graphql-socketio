import { z } from "zod";

const email = z.string().trim().toLowerCase().email();
const password = z.string().min(8).max(64);
const code = z.string().length(6);

export const registerDto = z.object({ userName: z.string().trim().min(2).max(20), email, password });
export const verifyAccountDto = z.object({ email, code });
export const loginDto = z.object({ email, password: z.string() });
export const emailDto = z.object({ email });
export const resetDto = z.object({ email, code, password });
export const refreshDto = z.object({ refreshToken: z.string() });
export const googleDto = z.object({ idToken: z.string() });

export type RegisterDto = z.infer<typeof registerDto>;
export type VerifyAccountDto = z.infer<typeof verifyAccountDto>;
