import nodemailer from "nodemailer";
import { env } from "../../config";
import Mail from "nodemailer/lib/mailer";
import { createHtmlEmail } from "./email.createMessage";
import tr from "zod/v4/locales/tr.js";






const transport = nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:env.appEmail,
        pass:env.appPassword
    }
})

export const sendEmail = async ({subject , to  }:Mail.Options, otp:number):Promise<void>=>{
     try {
        transport.sendMail({
            from :`"mostafa meligy" ${env.appEmail}`,
            to,
            subject,
            html:createHtmlEmail(otp)
        })
        console.log("send email sucessfully");
     } catch (error) {
        console.log(error);
        
     }
}