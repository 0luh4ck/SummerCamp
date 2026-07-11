// lib/audit.ts
// Journal d'audit : trace qui a fait quoi, et quand.

import { prisma } from "@/lib/prisma";

type LogAuditParams = {
  userId: string;
  action: string; // ex: "CHILD_CREATE", "ATTENDANCE_MARK", "DAY_CLOSE", "DAY_REOPEN", "USER_CREATE"
  entityType: string; // ex: "Child", "Attendance", "DayClosure", "User"
  entityId?: string;
  details?: Record<string, unknown>;
};

export async function logAudit(params: LogAuditParams) {
  await prisma.auditLog.create({
    data: {
      userId: params.userId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      details: params.details as any,
    },
  });
}
