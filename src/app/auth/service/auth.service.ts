import { createHash } from "crypto";
import { OAuth2Client } from "google-auth-library";
import { env } from "../../../lib/config/env";
import { cache } from "../../../lib/cache/init";
import { Provider } from "../enum";
import userRepository from "../../user/repository/user.repository";
import { IMailProvider } from "../../../pkg/email/mail.interface";
import { mailProvider } from "../../../lib/email/init";
import { toSeconds } from "../../../pkg/utils/time";
import { comparePassword, createSession, hashPassword, verifyToken } from "../utils";
import { RegisterDto, VerifyAccountDto } from "../dto/auth.dto";
import { generateOTPCode } from "../../../lib/utils/otp";
import * as errors from "../errors";

const sha = (value: string) => createHash("sha256").update(value).digest("hex");

class AuthService {
    private readonly userRepository = userRepository;
    private readonly mail: IMailProvider = mailProvider;
    private readonly google = new OAuth2Client(env.googleClientId);
    private readonly sendOtpKey = "otp:verify:";
    private readonly resetOtpKey = "otp:reset:";

    private sendCode = async (key: string, userId: string, email: string) => {
        if (await cache.incr(`cooldown:${key}${userId}`, 60) > 1) throw errors.tooManyTries;
        const code = generateOTPCode();
        await cache.set(`${key}${userId}`, sha(code), toSeconds(10, "minutes"));
        await cache.del(`tries:${key}${userId}`);
        await this.mail.send(email, "Your code", `Code: ${code} (valid for 10 minutes)`);
    };

    private checkCode = async (key: string, userId: string, code: string) => {
        if (await cache.incr(`tries:${key}${userId}`, toSeconds(10, "minutes")) > 5) throw errors.tooManyTries;
        const cacheCode = await cache.get(`${key}${userId}`);
        if (!cacheCode) throw errors.otpExpired;
        if (cacheCode !== sha(code)) throw errors.invalidCode;
    };

    register = async (registerDto: RegisterDto) => {
        // 1. check user existence
       const existing = await this.userRepository.findByEmail(registerDto.email);
if (existing?.isVerified) throw errors.userAlreadyExist;
if (existing) {
    await this.sendCode(this.sendOtpKey, existing.id, existing.email);
    return;}

        // 2. hash password and create user
        const password = await hashPassword(registerDto.password);
        const user = await this.userRepository.create({ ...registerDto, password });
        // 3. send otp
        await this.sendCode(this.sendOtpKey, user.id, user.email);
    };

    verifyAccount = async (verifyAccountDto: VerifyAccountDto) => {
        // 1. check user existence
        const user = await this.userRepository.findByEmail(verifyAccountDto.email);
        if (!user) throw errors.userNotExist;
        if (user.isVerified === true) throw errors.userAlreadyVerified;
        // 2. check otp validation
        await this.checkCode(this.sendOtpKey, user.id, verifyAccountDto.code);
        // 3. update user
        await this.userRepository.update({ _id: user._id }, { isVerified: true });
        // 4. delete otp
        await cache.del(`${this.sendOtpKey}${user.id}`);
    };

    login = async (email: string, password: string) => {
        const user = await this.userRepository.findByEmail(email).select("+password");
        if (!user?.password || !(await comparePassword(password, user.password))) throw errors.invalidCredentials;
        if (!user.isVerified) throw errors.notVerified;
        return createSession(user.id, user.tokenVersion);
    };

    loginWithGoogle = async (idToken: string) => {
        const ticket = await this.google.verifyIdToken({ idToken, audience: env.googleClientId })
            .catch(() => { throw errors.invalidToken; });
        const data = ticket.getPayload();
        if (!data?.email || !data.email_verified) throw errors.invalidToken;
        let user = await this.userRepository.findByEmail(data.email.toLowerCase());
        if (user && user.provider !== Provider.GOOGLE) throw errors.usePassword;
        user ??= await this.userRepository.create({
            email: data.email,
            userName: (data.name ?? "user").slice(0, 20).padEnd(2, "_"),
            provider: Provider.GOOGLE,
            isVerified: true,
        });
        return createSession(user.id, user.tokenVersion);
    };

    refreshToken = async (token: string) => {
        // 1. validate refresh token
        const { id, sid, ver, jti } = verifyToken(token, env.jwt.refreshSecret);
        // 2. check session (revoked or reused)
        const user = await this.userRepository.getOne({ _id: id });
        const current = await cache.getDel(`session:${id}:${sid}`);
        if (!user || user.tokenVersion !== ver || current !== jti) throw errors.invalidToken;
        // 3. rotate tokens
        return createSession(id, ver, sid);
    };

    logout = async (id: string, sid: string) => {
        await cache.del(`session:${id}:${sid}`);
    };

    forgotPassword = async (email: string) => {
        const user = await this.userRepository.findByEmail(email);
        if (user?.provider === Provider.LOCAL) await this.sendCode(this.resetOtpKey, user.id, email);
    };

    resetPassword = async (email: string, code: string, password: string) => {
        const user = await this.userRepository.findByEmail(email);
        if (!user) throw errors.otpExpired;
        await this.checkCode(this.resetOtpKey, user.id, code);
        await this.userRepository.update(
            { _id: user._id },
            { password: await hashPassword(password), isVerified: true, $inc: { tokenVersion: 1 } },
        );
        await cache.del(`${this.resetOtpKey}${user.id}`);
    };
}

export default new AuthService();
