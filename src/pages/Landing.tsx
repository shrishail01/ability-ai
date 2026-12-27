import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import {
  DEFAULT_COLLEGE_PROGRAMS,
  DEFAULT_COMMUNITY_ITEMS,
  DEFAULT_HOMEPAGE_SECTIONS,
  DEFAULT_LEADERSHIP,
  DEFAULT_PRODUCTS,
  DEFAULT_PROGRAMS,
  PageSectionRecord,
} from "../lib/defaultCmsData";
import { DynamicHomeData, DynamicPageSection } from "../components/home/HomeSections";
import { CmsErrorBoundary } from "../components/shared/CmsErrorBoundary";
import { ScrollProgressBar } from "../components/shared/ScrollMotion";
import { SeoHead } from "../components/shared/SeoHead";

function HomePageRenderer({
  sections,
  data,
}: {
  sections: PageSectionRecord[];
  data: DynamicHomeData;
}) {
  return (
    <main className="min-h-screen bg-white text-[#101828]">
      <ScrollProgressBar />
      <SeoHead
        route="/"
        title="Aibility — Believe. Build. Belong. | Practical AI Education & Products"
        description="Aibility brings practical AI education, in-house technology products, college initiatives, and innovation programs together to help students, institutions, and businesses turn ideas into real opportunities."
      />
      {sections.map((section) => (
        <DynamicPageSection
          key={section.sectionKey}
          section={section}
          data={data}
        />
      ))}
    </main>
  );
}

function LiveHomeContent() {
  const pageBundle = useQuery(api.cmsBuilder.getPageBySlug, {
    slug: "home",
    includeDrafts: false,
  });
  const products = useQuery(api.cmsDomain.listProducts, { includeDrafts: false });
  const programs = useQuery(api.cmsDomain.listPrograms, { includeDrafts: false });
  const colleges = useQuery(api.cmsDomain.listCollegePrograms, { includeDrafts: false });
  const community = useQuery(api.cmsDomain.listCommunityItems, { includeDrafts: false });
  const highlights = useQuery(api.cmsDomain.listHighlights, {
    includeDrafts: false,
    homepageOnly: true,
  });
  const leadership = useQuery(api.cmsDomain.listLeadershipProfiles, {
    includeUnverified: false,
  });
  const testimonials = useQuery(api.cms.listTestimonials);

  const sections: PageSectionRecord[] =
    pageBundle && pageBundle.sections.length > 0
      ? pageBundle.sections.map((s) => ({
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
        }))
      : DEFAULT_HOMEPAGE_SECTIONS;

  const data: DynamicHomeData = {
    products:
      products && products.length > 0
        ? products
        : DEFAULT_PRODUCTS,
    programs:
      programs && programs.length > 0
        ? programs
        : DEFAULT_PROGRAMS,
    colleges:
      colleges && colleges.length > 0
        ? colleges
        : DEFAULT_COLLEGE_PROGRAMS,
    community:
      community && community.length > 0
        ? community
        : DEFAULT_COMMUNITY_ITEMS,
    highlights: highlights ?? [],
    leadership:
      leadership && leadership.length > 0
        ? leadership
        : DEFAULT_LEADERSHIP,
    testimonials:
      testimonials && testimonials.length > 0
        ? testimonials.filter((t) => t.verified !== false)
        : [],
  };

  return <HomePageRenderer sections={sections} data={data} />;
}

export default function Landing() {
  const fallbackData: DynamicHomeData = {
    products: DEFAULT_PRODUCTS,
    programs: DEFAULT_PROGRAMS,
    colleges: DEFAULT_COLLEGE_PROGRAMS,
    community: DEFAULT_COMMUNITY_ITEMS,
    highlights: [],
    leadership: DEFAULT_LEADERSHIP,
    testimonials: [],
  };

  return (
    <CmsErrorBoundary
      fallback={
        <HomePageRenderer
          sections={DEFAULT_HOMEPAGE_SECTIONS}
          data={fallbackData}
        />
      }
    >
      <LiveHomeContent />
    </CmsErrorBoundary>
  );
}
