import z from "zod"
import { resetPasswordSchame, signupSchame, verifySchame } from "./auth.validation"

export interface LoginDto {
    email :string,
    password:string
}

// export interface SignupDto extends LoginDto{
//     name:string
// }

export type SignupDto= z.infer<typeof signupSchame.body>
export type VerifyDto= z.infer<typeof verifySchame.body>
export type ResetPasswordDto = z.infer<typeof resetPasswordSchame.body>