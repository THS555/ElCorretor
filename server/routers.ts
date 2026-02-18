import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { propertyRouter } from "./propertyRouter";
import { kenloRouter } from "./kenloRouter";
import { whatsappRouter } from "./whatsappRouter";
import { notificationsRouter } from "./notificationsRouter";
import { automationRouter } from "./automationRouter";
import { sketchupRouter } from "./sketchupRouter";
import { clientRouter } from "./clientRouter";
import { alternativeLeadsRouter } from "./alternativeLeadsRouter";
import { crmLeadsRouter } from "./crmLeadsRouter";
import { webhookRouter } from "./webhookRouter";
import { scheduledSearchesRouter } from "./scheduledSearchesRouter";
import { interactionsRouter } from "./interactionsRouter";
import { attachmentsRouter } from "./attachmentsRouter";
import { videoRouter } from "./videoRouter";
import { socialMediaAutomationRouter } from "./socialMediaAutomationRouter";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  kenlo: kenloRouter,
  whatsapp: whatsappRouter,
  notifications: notificationsRouter,
  automation: automationRouter,
  sketchup: sketchupRouter,
  video: videoRouter,
  socialMediaAutomation: socialMediaAutomationRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  property: propertyRouter,
  leads: clientRouter,
  alternativeLeads: alternativeLeadsRouter,
  crmLeads: crmLeadsRouter,
  webhook: webhookRouter,
  scheduledSearches: scheduledSearchesRouter,
  interactions: interactionsRouter,
  attachments: attachmentsRouter,
});

export type AppRouter = typeof appRouter;
