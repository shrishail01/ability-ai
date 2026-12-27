import { useQuery } from "convex/react";
import { useParams, Link } from "react-router";
import { api } from "../convex/_generated/api";
import {
  DEFAULT_COLLEGE_PROGRAMS,
  DEFAULT_COMMUNITY_ITEMS,
  DEFAULT_LEADERSHIP,
  DEFAULT_PRODUCTS,
  DEFAULT_PROGRAMS,
  PageSectionRecord,
} from "../lib/defaultCmsData";
import { DynamicHomeData, DynamicPageSection } from "../components/home/HomeSections";
import { SeoHead } from "../components/shared/SeoHead";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import NotFound from "./NotFound";

function LiveCustomPage({ slug }: { slug: string }) {
  const bundle = useQuery(api.cmsBuilder.getPageBySlug, {
    slug,
    includeDrafts: false,
  });
  const products = useQuery(api.cmsDomain.listProducts, { includeDrafts: false });
  const programs = useQuery(api.cmsDomain.listPrograms, { includeDrafts: false });
  const colleges = useQuery(api.cmsDomain.listCollegePrograms, { includeDrafts: false });
  const community = useQuery(api.cmsDomain.listCommunityItems, { includeDrafts: false });
  const highlights = useQuery(api.cmsDomain.listHighlights, { includeDrafts: false });
  const leadership = useQuery(api.cmsDomain.listLeadershipProfiles, {
    includeUnverified: false,
  });

  if (bundle === undefined) {
    return (
      <main className="min-h-screen pt-32 pb-20 px-4 text-center text-sm text-[#667085]">
        Loading page...
      </main>
    );
  }

  if (!bundle) {
    return <NotFound />;
  }

  const data: DynamicHomeData = {
    products: products && products.length > 0 ? products : DEFAULT_PRODUCTS,
    programs: programs && programs.length > 0 ? programs : DEFAULT_PROGRAMS,
    colleges: colleges && colleges.length > 0 ? colleges : DEFAULT_COLLEGE_PROGRAMS,
    community: community && community.length > 0 ? community : DEFAULT_COMMUNITY_ITEMS,
    highlights: highlights ?? [],
    leadership: leadership && leadership.length > 0 ? leadership : DEFAULT_LEADERSHIP,
    testimonials: [],
  };

  const sections: PageSectionRecord[] = bundle.sections.map((s) => ({
    _id: s._id,
    pageSlug: s.pageSlug,
    sectionKey: s.sectionKey,
    sectionType: s.sectionType,
    title: s.title,
    subtitle: s.subtitle,
    eyebrow: s.eyebrow,
    body: s.body,
    itemsJson: s.itemsJson,
    buttonsJson: s.buttonsJson,
    mediaRefsJson: s.mediaRefsJson,
    styleConfigJson: s.styleConfigJson,
    visible: s.visible,
    isDraft: s.isDraft,
    order: s.order,
  }));

  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <SeoHead
        route={bundle.page.route}
        title={bundle.page.metaTitle || `${bundle.page.title} | Aibility`}
        description={bundle.page.metaDescription}
      />
      {sections.length === 0 ? (
        <section className="pt-32 pb-20 px-4 max-w-4xl mx-auto text-center space-y-4">
          <h1 className="text-4xl font-extrabold">{bundle.page.title}</h1>
          <p className="text-sm text-[#667085]">
            Add sections to this page inside the Admin Page Builder.
          </p>
          <Link
            to="/admin/builder"
            className="inline-block px-5 py-2.5 rounded-lg bg-[#101828] text-white text-sm font-semibold"
          >
            Open Page Builder
          </Link>
        </section>
      ) : (
        sections.map((sec) => (
          <DynamicPageSection key={sec.sectionKey} section={sec} data={data} />
        ))
      )}
    </main>
  );
}

export default function CustomPage() {
  const { customSlug = "" } = useParams();
  return (
    <CmsErrorBoundary fallback={<NotFound />}>
      <LiveCustomPage slug={customSlug} />
    </CmsErrorBoundary>
  );
}
