import { ActivityLog } from "../models/ActivityLog.js";

export async function logActivity({ project, actor, action, entityType, entityId, message }) {
  await ActivityLog.create({ project, actor, action, entityType, entityId, message });
}
