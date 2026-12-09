import { z } from "zod";

const assignmentParams = z
  .object({
    requestId: z.uuid(),
    volunteerId: z.uuid(),
  })
  .strict();

export const claimRequestValidator = z.object({
  params: z
    .object({
      requestId: z.uuid(),
    })
    .strict(),
});

export const directAssignmentValidator = z.object({
  body: z
    .object({
      requestId: z.uuid(),
      volunteerId: z.uuid(),
    })
    .strict(),
});

export const assignmentActionValidator = z.object({
  params: assignmentParams,
});
