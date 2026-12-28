import { connection } from "next/server";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { createBlogPost, listAdminBlogPosts } from "@/server/services/blog-admin-service";

export async function GET() {
  await connection();
  return withAdminRead("content.read", async () => {
    const posts = await listAdminBlogPosts();
    return apiSuccess(posts);
  });
}

export async function POST(request: Request) {
  await connection();
  return withAdminMutation(request, "content.write", async ({ user, ip }) => {
    try {
      const body = await request.json();
      const post = await createBlogPost(body, user.id);
      await auditAdminAction({
        actorId: user.id,
        action: "blog.created",
        entityType: "blog_post",
        entityId: post.id,
        ip,
        metadata: { slug: post.slug },
      });
      return apiSuccess(post, 201);
    } catch (error) {
      return apiError(400, "invalid_request", error instanceof Error ? error.message : "Failed to create post.");
    }
  });
}
