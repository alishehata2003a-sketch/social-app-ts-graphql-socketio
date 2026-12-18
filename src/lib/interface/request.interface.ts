import { Request } from "express";
import { TUserPayload } from "./userPayload.interface";

export interface AuthRequest extends Request { user?: TUserPayload }
