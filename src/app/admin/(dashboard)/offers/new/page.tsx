import { AdminHeading } from "@/components/admin/admin-heading";
import { OfferEditor } from "@/components/admin/offer-editor";

export default function NewOfferPage() {
  return (
    <div>
      <AdminHeading
        eyebrow="Website · Offers"
        title="New Seasonal Offer"
        description="Save a draft and review validity dates before publishing."
      />
      <OfferEditor
        initial={{
          title: "",
          slug: "",
          summary: "",
          description: "",
          terms: "",
          ctaLabel: "Enquire for Offer",
          ctaHref: "/booking",
          coverImageId: null,
          startsOn: null,
          endsOn: null,
          sortOrder: 0,
          seoTitle: "",
          seoDescription: "",
          publicationStatus: "DRAFT",
        }}
      />
    </div>
  );
}
