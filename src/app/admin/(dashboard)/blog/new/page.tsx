import { AdminHeading } from "@/components/admin/admin-heading";
import { BlogEditor } from "@/components/admin/blog-editor";

export default function NewBlogPostPage() {
  return (
    <div>
      <AdminHeading
        eyebrow="Website · Journal"
        title="New Journal Article"
        description="Save a draft before publishing to the public website."
      />
      <BlogEditor
        initial={{
          title: "",
          slug: "",
          excerpt: "",
          body: "",
          category: "Journal",
          tags: [],
          authorName: "The Lake House Koggala",
          coverImageId: null,
          seoImageId: null,
          seoTitle: "",
          seoDescription: "",
          publicationStatus: "DRAFT",
        }}
      />
    </div>
  );
}
