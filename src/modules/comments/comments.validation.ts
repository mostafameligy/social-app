import z from "zod";

export const createCommentSchame = {
    body:z.object({
        content:z.string().min(5).max(500),
        postImage:z.string().optional()
    })
}

export const updateCommentSchame = {
    body:z.object({
        content:z.string().min(5).max(500).optional(),
        postImage:z.string().optional()
    })
}