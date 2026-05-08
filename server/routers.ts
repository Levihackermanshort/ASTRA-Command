import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  loginLocalAccount,
  loginWithLocalGoogle,
  registerLocalAccount,
} from "./localAuth";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    register: publicProcedure
      .input(
        z.object({
          name: z.string().trim().min(1, "Name is required"),
          email: z.string().trim().email("Enter a valid email"),
          password: z.string().min(8, "Password must be at least 8 characters"),
        })
      )
      .mutation(async ({ input }) => registerLocalAccount(input)),
    login: publicProcedure
      .input(
        z.object({
          email: z.string().trim().email("Enter a valid email"),
          password: z.string().min(1, "Password is required"),
        })
      )
      .mutation(({ ctx, input }) => loginLocalAccount(ctx.req, ctx.res, input)),
    googleLogin: publicProcedure.mutation(({ ctx }) =>
      loginWithLocalGoogle(ctx.req, ctx.res)
    ),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
