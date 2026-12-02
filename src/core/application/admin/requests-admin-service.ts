import { COLLECTION_KEYS } from "../../domain/content/collections";
import { REQUEST_STATUSES, type RequestRecord, type RequestStatus, type RequestType } from "../../domain/requests";
import { notFound, validation } from "../../domain/shared/errors";
import type { AuditLog, Clock, ContentRepository, RequestRepository } from "../ports";

export class RequestsAdminService {
  constructor(
    private readonly repo: RequestRepository,
    private readonly audit: AuditLog,
    private readonly clock: Clock,
  ) {}

  async list(filter: { status?: RequestStatus; type?: RequestType } = {}): Promise<RequestRecord[]> {
    const all = await this.repo.list();
    return all
      .filter((r) => (!filter.status || r.status === filter.status) && (!filter.type || r.type === filter.type))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async get(id: string): Promise<RequestRecord> {
    const r = await this.repo.get(id);
    if (!r) throw notFound("Solicitud");
    return r;
  }

  async update(id: string, patch: { status?: string; internalNotes?: string }, actor: string): Promise<RequestRecord> {
    if (patch.status !== undefined && !(REQUEST_STATUSES as readonly string[]).includes(patch.status)) {
      throw validation("Estado inválido");
    }
    const updated = await this.repo.update(id, (r) => ({
      ...r,
      status: (patch.status as RequestStatus | undefined) ?? r.status,
      internalNotes: patch.internalNotes !== undefined ? patch.internalNotes.slice(0, 4000) : r.internalNotes,
      updatedAt: this.clock.now().toISOString(),
    }));
    await this.audit.append({
      at: this.clock.now().toISOString(),
      actor,
      action: "request.updated",
      collection: "requests",
      targetId: id,
      detail: patch.status,
    });
    return updated;
  }
}

export class DashboardService {
  constructor(
    private readonly content: ContentRepository,
    private readonly requests: RequestRepository,
    private readonly audit: AuditLog,
  ) {}

  async summary() {
    const collections = await Promise.all(
      COLLECTION_KEYS.map(async (key) => {
        const records = await this.content.list(key);
        return {
          key,
          total: records.length,
          published: records.filter((r) => r.status === "published").length,
          draft: records.filter((r) => r.status === "draft").length,
          pending: records.filter((r) => r.status === "published" && r.publishedRevision !== r.revision).length,
        };
      }),
    );
    const requests = await this.requests.list();
    return {
      collections,
      requests: { total: requests.length, new: requests.filter((r) => r.status === "new").length },
      recentRequests: requests.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
      activity: await this.audit.recent(10),
    };
  }
}
