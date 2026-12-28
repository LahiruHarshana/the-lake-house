import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import {
  archiveBlogPost,
  getAdminBlogPostById,
  updateBlogPostDraft,
} from "@/server/services/blog-admin-service";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminRead("content.read", async () => {
    const post = await getAdminBlogPostById(id);
    if (!post) return apiError(404, "not_found", "Article not found.");
    return apiSuccess(post);
  });
}

export async function PATCH(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.write", async ({ user, ip }) => {
    try {
      const body = await request.json();
      const post = await updateBlogPostDraft(id, body, user.id);
      if (!post) return apiError(404, "not_found", "Article not found.");
      await auditAdminAction({
        actorId: user.id,
        action: "blog.draft_saved",
        entityType: "blog_post",
        entityId: post.id,
        ip,
      });
      return apiSuccess(post);
    } catch (error) {
      return apiError(400, "invalid_request", error instanceof Error ? error.message : "Failed to update article.");
    }
  });
}

export async function DELETE(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.publish", async ({ user, ip }) => {
    const archived = await archiveBlogPost(id, user.id);
    if (!archived) return apiError(404, "not_found", "Article not found.");
    await auditAdminAction({
      actorId: user.id,
      action: "blog.archived",
      entityType: "blog_post",
      entityId: id,
      ip,
    });
    return apiSuccess({ archived: true });
  });
}
