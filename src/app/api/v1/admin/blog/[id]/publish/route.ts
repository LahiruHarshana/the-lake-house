import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation } from "@/lib/admin-route";
import { publishBlogPost, unpublishBlogPost } from "@/server/services/blog-admin-service";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  await connection();
  const { id } = await params;
  return withAdminMutation(request, "content.publish", async ({ user, ip }) => {
    let action: "publish" | "unpublish" = "publish";
    try {
      const body = (await request.json()) as { action?: string };
      if (body?.action === "unpublish") action = "unpublish";
    } catch {
      // empty body defaults to publish
    }
    const post = action === "unpublish" ? await unpublishBlogPost(id, user.id) : await publishBlogPost(id, user.id);
    if (!post) return apiError(404, "not_found", "Article not found.");
    await auditAdminAction({
      actorId: user.id,
      action: action === "unpublish" ? "blog.unpublished" : "blog.published",
      entityType: "blog_post",
      entityId: post.id,
      ip,
    });
    return apiSuccess(post);
  });
}
