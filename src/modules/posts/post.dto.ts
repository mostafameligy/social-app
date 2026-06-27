import z from "zod";
import { createPostSchame } from "./post.validation";

export type createPostDto= z.infer<typeof createPostSchame>