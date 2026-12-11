export type SectorSlug =
  | 'residential'
  | 'hospitality'
  | 'healthcare-wellbeing'
  | 'workplace'
  | 'education'
  | 'retail-commercial';

export type CaseStudySlug =
  | 'six-senses'
  | 'emirates-hills'
  | 'adina'
  | 'all-england-practice'
  | 'by-modern'
  | 'medical-accommodation'
  | 'treasury';

export interface GallerySlide {
  src: string;
  alt: string;
  caption: string;
  focalPoint?: string;
}

export interface FounderMediaItem {
  type: 'photo' | 'video';
  title: string;
  subtitle: string;
  src: string;
  poster?: string;
  aspect?: 'portrait' | 'landscape';
}

export interface SectorData {
  slug: SectorSlug;
  number: string;
  title: string;
  href: string;
  lead: string;
  intro: string;
  focusChips: string[];
  primaryResearch: {
    eyebrow: string;
    heading: string;
    intro: string;
    stat: string;
    statLabel: string;
    detail: string;
    disclaimer: string;
    source: string;
    sourceUrl: string;
    sourceLabel: string;
  };
  secondaryResearch: {
    eyebrow: string;
    heading: string;
    summary: string;
    imageSrc: string;
    imageAlt: string;
  };
  caseStudies: Array<{
    slug: CaseStudySlug;
    featured: boolean;
    eyebrow: string;
    title: string;
    sector: string;
    location: string;
    summary: string;
    imageSrc: string;
    imageAlt: string;
    href: string;
  }>;
}

export interface CaseStudyData {
  slug: CaseStudySlug;
  href: string;
  sectorSlug: SectorSlug;
  sectorName: string;
  sectorHref: string;
  title: string;
  subtitle: string;
  location: string;
  sectorDetail: string;
  approach: string;
  gallery: GallerySlide[];
  overview: string;
  purpose: {
    heading: string;
    body: string;
  };
  method: {
    heading: string;
    intro: string;
    pillars: Array<{
      title: string;
      body: string;
    }>;
  };
  evidence: {
    heading: string;
    intro: string;
    stat: string;
    statLabel: string;
    summary: string;
    disclaimer: string;
    source: string;
    sourceUrl: string;
    sourceLabel: string;
  };
  outcome: {
    heading: string;
    lead: string;
    body: string;
    figureSrc: string;
    figureAlt: string;
    figureCaption: string;
    figureFocalPoint?: string;
  };
  founderPerspective?: {
    eyebrow: string;
    heading: string;
    intro: string;
    items: FounderMediaItem[];
  };
  nextCaseStudy: {
    title: string;
    subtitle: string;
    href: string;
  };
}

export const RESEARCH_SECTORS: SectorData[] = [
  {
    slug: 'residential',
    number: '01',
    title: 'Residential',
    href: '/research-library',
    lead: 'Elevating Residential Living Through Art and Wellbeing.',
    intro:
      "A home expresses identity, memory and belonging. Through Strategic Art Integration™, Art Masons curates artworks that respond to its architecture and residents' lifestyles and aspirations. From quiet restoration to a compelling visual identity, each selection considers emotional resonance, spatial relationships and its contribution to the property's presentation and perceived value.",
    focusChips: ['Emotional Wellbeing', 'Sense of Place', 'Perceived Property Value'],
    primaryResearch: {
      eyebrow: 'Wellbeing Research',
      heading: 'Art, Health & Emotional Wellbeing',
      intro:
        "The WHO's review of over 3,000 studies identifies evidence linking arts engagement with health and wellbeing, offering insights into creating more emotionally supportive residential environments.",
      stat: '3,000+',
      statLabel: 'Arts & Health Studies',
      detail:
        "WHO's review synthesised evidence across diverse art forms, populations and settings, providing broad context for wellbeing rather than proving the effects of displayed residential artwork.",
      disclaimer:
        'Independent WHO research covering diverse arts and health settings; findings were not measured in an Art Masons residence.',
      source:
        'Fancourt, D. & Finn, S. (2019), What is the evidence on the role of the arts in improving health and well-being?, WHO Regional Office for Europe, HEN synthesis report 67.',
      sourceUrl: 'https://www.who.int/europe/publications/i/item/9789289054553',
      sourceLabel: 'who.int',
    },
    secondaryResearch: {
      eyebrow: 'Sense of Place Research',
      heading: 'Art, Identity & Sense of Place',
      summary:
        "Al-Tarazi et al.'s mixed-method research linked home personalisation with residents' psychological wellbeing, offering context for belonging; it did not isolate artwork or establish property-value effects.",
      imageSrc: '/consultancy/doc-images/kix_tmc7n987754p.webp',
      imageAlt:
        'Sage Green Rothko in the main living room, showing how the artwork contributes to the residence’s identity, visual harmony and sense of place',
    },
    caseStudies: [
      {
        slug: 'six-senses',
        featured: true,
        eyebrow: 'Featured · Case Study',
        title: 'Six Senses Residences — The Palm Jumeirah',
        sector: 'Residential',
        location: 'Dubai, United Arab Emirates',
        summary:
          'Seven carefully curated artworks inspired by Rothko, Monet, Pollock and Frankenthaler bring visual harmony, emotional depth and a distinctive sense of place to this luxury Palm Jumeirah residence.',
        imageSrc: '/consultancy/doc-images/kix_4d4dudn34i13.webp',
        imageAlt: 'Six Senses Residences Panoramic Living Room',
        href: '/case-study-six-senses',
      },
      {
        slug: 'emirates-hills',
        featured: false,
        eyebrow: 'Case Study',
        title: 'Emirates Hills — Dubai',
        sector: 'Residential',
        location: 'Dubai, United Arab Emirates',
        summary: 'The Artful Abode — Art as a Strategic Multiplier',
        imageSrc: '/consultancy/doc-images/i_4.webp',
        imageAlt: 'Emirates Hills Grand Living Room',
        href: '/case-study-emirates-hills',
      },
    ],
  },
  {
    slug: 'hospitality',
    number: '02',
    title: 'Hospitality',
    href: '/research-library-hospitality',
    lead: 'A Sense of Place. A Reason to Remember.',
    intro:
      'Art has the potential to shape how guests experience, navigate and remember a destination.\nThrough Strategic Art Integration™, Art Masons brings together research, artistic expertise and an understanding of the built environment to create art strategies that support guest wellbeing, strengthen a sense of place and contribute to distinctive, memorable hospitality experiences.',
    focusChips: ['Guest Experience', 'Sense of Place', 'Wayfinding & Wellbeing'],
    primaryResearch: {
      eyebrow: 'Wellbeing Research',
      heading: 'Art, Stress Reduction & Guest Experience',
      intro:
        'Research into physiological responses to original artworks highlights their potential to reduce stress and support emotional wellbeing, informing the creation of more restorative hospitality environments.',
      stat: '22%',
      statLabel: 'Lower Cortisol Levels',
      detail:
        'In a study of 50 adults, average cortisol fell 22% after viewing gallery originals, compared with 8% after viewing reprints in a laboratory setting.',
      disclaimer:
        'Small gallery-versus-laboratory study; artwork authenticity and setting differed, so their separate effects cannot be established.',
      source:
        "Worrell et al. (2025), King's College London and The Courtauld, co-funded by Art Fund and the Psychiatry Research Trust, as reported by The Courtauld.",
      sourceUrl:
        'https://courtauld.ac.uk/news-blogs/2025/first-of-its-kind-study-proves-positive-impact-of-art-on-the-body/',
      sourceLabel: 'courtauld.ac.uk',
    },
    secondaryResearch: {
      eyebrow: 'Wayfinding Research',
      heading: 'Art, Spatial Memory & Wayfinding',
      summary:
        'A 2022 virtual-gallery study linked greater artwork liking with better recall of its wall location; this offers context for spatial memory, not proof of hotel wayfinding.',
      imageSrc: '/consultancy/figma/lighting-restaurant.webp',
      imageAlt: 'Restaurant interior where lighting and artwork shape guest atmosphere',
    },
    caseStudies: [
      {
        slug: 'adina',
        featured: true,
        eyebrow: 'Featured · Case Study',
        title: 'Adina Hotel Sydney Darling Harbour',
        sector: 'Hospitality',
        location: 'Sydney, Australia',
        summary:
          'A location-led art strategy drawing on Darling Harbour’s heritage to inform artistic selection, spatial storytelling and a distinctive sense of place, creating meaningful connections between the artwork, the environment and the guest experience.',
        imageSrc: '/consultancy/doc-images/kix_z0lp9gwpdkoi.webp',
        imageAlt: 'Adina Hotel Sydney Darling Harbour dining area',
        href: '/case-study-adina',
      },
    ],
  },
  {
    slug: 'healthcare-wellbeing',
    number: '03',
    title: 'Healthcare & Wellbeing',
    href: '/research-library-healthcare-wellbeing',
    lead: 'Art supporting calm, dignity, confidence and wellbeing.',
    intro:
      "Beyond the Frame™, art can offer reassurance during uncertainty, positive distraction and dignity within clinical spaces. Through Strategic Art Integration™, Art Masons considers the emotional needs of patients, visitors and healthcare professionals. Artworks respond to each space's purpose, contributing to a compassionate, calming and welcoming environment that recognises the human experience of care.",
    focusChips: ['Calm & Dignity', 'Confidence & Wellbeing', 'Positive Distraction'],
    primaryResearch: {
      eyebrow: 'Patient Wellbeing Research',
      heading: 'Art and Patient Wellbeing',
      intro:
        'A survey of 210 clinic patients and visitors found that approximately 84% felt better or much better because of the artwork, as reported in a healthcare review.',
      stat: '84%',
      statLabel: 'Feeling Better',
      detail:
        'Approximately 84% of 210 clinic patients and visitors reported that artwork made them feel better or much better, according to the cited review.',
      disclaimer:
        'Independent clinic survey of self-reported feelings, summarised in a review; not an Art Masons project outcome.',
      source:
        'Nanda (2002), survey of 210 clinic patients and visitors, as summarised in Fudickar et al., Evidence-based art in the hospital (online 2021; journal issue 2022).',
      sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8326640/',
      sourceLabel: 'pmc.ncbi.nlm.nih.gov',
    },
    secondaryResearch: {
      eyebrow: 'Positive Distraction Research',
      heading: 'Art, Positive Distraction & Patient Experience',
      summary:
        "Fudickar et al.'s review found varied evidence that visual art can influence mood, comfort and social interaction in healthcare; results depended on setting and study design.",
      imageSrc: '/consultancy/doc-images/kix_48uk3em38aac.webp',
      imageAlt:
        'Corridor photograph showing artwork integrated into the clinical environment, supporting a calm and reassuring patient experience',
    },
    caseStudies: [
      {
        slug: 'all-england-practice',
        featured: true,
        eyebrow: 'Featured · Case Study',
        title: 'The All England Practice, Dubai',
        sector: 'Healthcare & Wellbeing',
        location: 'Dubai, United Arab Emirates',
        summary:
          'An art strategy introducing warmth and visual interest to a clinical setting, with selections and placement shaped around the experience of patients, visitors and staff.',
        imageSrc: '/consultancy/doc-images/kix_1y8tjh5rqomb.webp',
        imageAlt: 'The All England Practice reception desk with integrated abstract painting',
        href: '/case-study-all-england-practice',
      },
    ],
  },
  {
    slug: 'workplace',
    number: '04',
    title: 'Workplace',
    href: '/research-library-workplace',
    lead: 'Inspiring People. Enriching the Working Day.',
    intro:
      'A workplace should inspire the people who use it. Through Strategic Art Integration™, Art Masons explores how visual environments can stimulate curiosity, encourage creative thinking and connect people with their surroundings. Guided by research into workplace experience, we select art that expresses organisational identity, invites engagement and helps people feel valued and inspired.',
    focusChips: ['Employee Wellbeing', 'Creativity & Engagement', 'Workplace Identity'],
    primaryResearch: {
      eyebrow: 'Employee Wellbeing Research',
      heading: 'Art, Employee Wellbeing & Workplace Engagement',
      intro:
        "A commissioned UK survey explored workers' perceptions of art and office environments, indicating interest in visually engaging surroundings rather than demonstrating improvements in health or performance.",
      stat: '69%',
      statLabel: 'Positive Workplace Wellbeing',
      detail:
        'In a commissioned survey, 69% of respondents believed interesting, visually attractive artwork positively affected their wellbeing at work, reflecting perceptions rather than measured health outcomes.',
      disclaimer:
        'Commissioned UK survey of self-reported perceptions; not a causal test or an Art Masons project result.',
      source:
        'Art of the Workplace (2022), commissioned by Brookfield Properties with The School of Life, using a UK survey conducted by Perspectus Global.',
      sourceUrl:
        'https://creativelandtrust.org/wp-content/uploads/2022/12/Art-of-The-Workplace_Brookfield-Properties-x-The-School-of-L.pdf',
      sourceLabel: 'creativelandtrust.org',
    },
    secondaryResearch: {
      eyebrow: 'Creativity Research',
      heading: 'Art and Perceived Workplace Creativity',
      summary:
        'The 2022 Art of the Workplace report associated enriched offices and cultural access with greater self-reported creative inspiration; it did not directly test creative performance.',
      imageSrc: '/consultancy/doc-images/i_14.webp',
      imageAlt:
        'Boardroom interior showing integrated contemporary artwork creating focus and dialogue',
    },
    caseStudies: [
      {
        slug: 'by-modern',
        featured: true,
        eyebrow: 'Featured · Case Study',
        title: 'By Modern, Sydney',
        sector: 'Workplace',
        location: 'Sydney, Australia',
        summary:
          "A large abstract artwork anchors By Modern's Sydney office, bringing expressive movement into the architecture and providing a shared point of interest for employees and visitors.",
        imageSrc: '/consultancy/doc-images/i_13.webp',
        imageAlt:
          'Open-plan office photograph showing the expressive abstract artwork integrated within By Modern Sydney',
        href: '/case-study-by-modern',
      },
    ],
  },
  {
    slug: 'education',
    number: '05',
    title: 'Education',
    href: '/research-library-education',
    lead: 'Art supporting learning, creativity, belonging and wellbeing.',
    intro:
      'Learning extends into spaces where students study, collaborate, socialise and recharge. Through Strategic Art Integration™, Art Masons considers these different cognitive and emotional demands, curating artworks that invite curiosity, creative exploration and belonging. From stimulating communal areas to quieter settings for reflection, each selection responds to how people learn, interact and experience their surroundings.',
    focusChips: ['Cognitive Development', 'Creativity & Imagination', 'Student Wellbeing'],
    primaryResearch: {
      eyebrow: 'Learning Environment Research',
      heading: 'Visual Environments & Learning Outcomes',
      intro:
        'Carnegie Mellon University research found that highly decorated classrooms can distract young learners and reduce learning performance, highlighting the importance of balanced visual stimulation in educational environments.',
      stat: '13',
      statLabel: 'percentage points Higher Learning Accuracy',
      detail:
        'Across six science lessons, kindergarten children answered 55% of questions correctly in a sparse laboratory classroom versus 42% in a highly decorated classroom.',
      disclaimer:
        'Independent peer-reviewed classroom research involving young children; not a measured outcome from an Art Masons educational project.',
      source:
        'Fisher, A. V., Godwin, K. E., & Seltman, H. (2014). Visual Environment, Attention Allocation, and Learning in Young Children: When Too Much of a Good Thing May Be Bad.',
      sourceUrl: 'https://doi.org/10.1177/0956797614533801',
      sourceLabel: 'doi.org/10.1177/0956797614533801',
    },
    secondaryResearch: {
      eyebrow: 'Restorative Design Research',
      heading: 'Nature Imagery and Restorative Spaces',
      summary:
        'Felsten (2009) found that students rated campus settings with nature murals as more restorative, providing context for study-break environments rather than evidence of improved learning.',
      imageSrc: '/consultancy/doc-images/i_18.webp',
      imageAlt: 'Student Breakout Area with integrated artwork supporting social connection and rest',
    },
    caseStudies: [
      {
        slug: 'medical-accommodation',
        featured: true,
        eyebrow: 'Featured · Case Study',
        title: 'Medical Staff & Student Accommodation — Sydney',
        sector: 'Education',
        location: 'Sydney, Australia',
        summary:
          'Artworks across private, study and communal spaces create a cohesive home away from home, designed to support belonging, concentration, rest and restoration.',
        imageSrc: '/consultancy/doc-images/kix_at58n41pj0ad.webp',
        imageAlt: 'Reception Area featuring warm timber wall and large orange artwork',
        href: '/case-study-medical-accommodation',
      },
    ],
  },
  {
    slug: 'retail-commercial',
    number: '06',
    title: 'Retail & Commercial',
    href: '/research-library-retail-commercial',
    lead: 'Strengthening brand identity, customer engagement and perceived value.',
    intro:
      'Every visual encounter shapes how a brand is perceived and remembered. Through Strategic Art Integration™, Art Masons considers the customer journey, identifying opportunities for art to express identity and enrich spatial experience. From first impressions to unexpected discoveries, artworks invite engagement and emotional connection, giving visitors reasons to linger, explore and return.',
    focusChips: ['Brand Identity', 'Customer Engagement', 'Perceived Value'],
    primaryResearch: {
      eyebrow: 'Consumer Behaviour Research',
      heading: 'Art & Consumer Behaviour',
      intro:
        "Research into retail environments suggests that artistic elements can influence shoppers' emotional responses, perceptions and engagement, supporting the role of art in creating distinctive commercial experiences.",
      stat: '300',
      statLabel: 'Shopping mall participants',
      detail:
        'A survey of 300 Bangkok mall shoppers linked artistic elements with emotional and symbolic shopping value, which was associated with satisfaction and behavioural intentions.',
      disclaimer:
        'Single-mall survey and statistical modelling; associations do not establish causation or outcomes at an Art Masons project.',
      source:
        'Vukadin, A., Wongkitrungrueng, A. & Assarut, N. (2018), When art meets mall: impact on shopper responses, Journal of Product & Brand Management, 27(3), 277–293.',
      sourceUrl: 'https://doi.org/10.1108/JPBM-01-2017-1406',
      sourceLabel: 'doi.org/10.1108/JPBM-01-2017-1406',
    },
    secondaryResearch: {
      eyebrow: 'Luxury Perception Research',
      heading: 'Art Infusion & Luxury Perception',
      summary:
        'Hagtvedt and Patrick (2008) found that visual art enhanced product evaluations through luxury perceptions in packaging, advertising and design experiments; this does not establish sales uplift.',
      imageSrc: '/consultancy/doc-images/kix_pk4936lzlfub.webp',
      imageAlt:
        'Card Players artwork in the historic Old Bank Manager’s Room, illustrating how art contributes to atmosphere, storytelling and perceived value within a commercial setting',
    },
    caseStudies: [
      {
        slug: 'treasury',
        featured: true,
        eyebrow: 'Featured · Case Study',
        title: 'The Treasury, Whitby',
        sector: 'Retail & Commercial',
        location: 'Whitby, United Kingdom',
        summary:
          "A venue-wide art strategy weaving Whitby's maritime heritage, Victorian history and unsung heroes into distinct room stories across The Treasury’s bar, lounge and restaurant.",
        imageSrc: '/consultancy/doc-images/kix_m7f4pi5w7v1q.webp',
        imageAlt: "Old Bank Manager's Room with fireplace and curated maritime artwork",
        href: '/case-study-treasury',
      },
    ],
  },
];

export const CASE_STUDIES: CaseStudyData[] = [
  {
    slug: 'six-senses',
    href: '/case-study-six-senses',
    sectorSlug: 'residential',
    sectorName: 'Residential',
    sectorHref: '/research-library',
    title: 'Six Senses Residences — The Palm Jumeirah',
    subtitle: 'The Art of Living Beautifully, with Purpose.',
    location: 'Dubai, United Arab Emirates',
    sectorDetail: 'Residential',
    approach: 'Strategic Art Integration™',
    gallery: [
      {
        src: '/consultancy/doc-images/kix_4d4dudn34i13.webp',
        alt: 'Panoramic living room overlooking Palm Jumeirah with curated artwork',
        caption: 'Panoramic Living Room — Primary Hero',
        focalPoint: '50% 42%',
      },
      {
        src: '/consultancy/doc-images/kix_ng2vxi6489nk.webp',
        alt: 'Six Senses Palm Jumeirah waterfront setting and exterior sense of place',
        caption: 'Waterfront Setting & Sense of Place',
        focalPoint: '50% 50%',
      },
      {
        src: '/consultancy/doc-images/kix_tmc7n987754p.webp',
        alt: 'Sage Green Rothko artwork integrated into the main living room',
        caption: 'Sage Green Rothko — Main Living Room',
        focalPoint: '55% 28%',
      },
      {
        src: '/consultancy/doc-images/kix_vadbyk74mnsn.webp',
        alt: 'White and Black Pollock artwork in the dining area setting',
        caption: 'White & Black Pollock — Dining Area',
        focalPoint: '40% 35%',
      },
      {
        src: '/consultancy/doc-images/kix_t8fo6rib0st.webp',
        alt: 'Frankenthaler Dark Green painting on opposite living room wall',
        caption: 'Frankenthaler Dark Green — Opposite Living Room Wall',
        focalPoint: '45% 32%',
      },
      {
        src: '/consultancy/doc-images/kix_qhoatrc9nmx.webp',
        alt: 'Sage Green and Rust Rothko artwork inside the study interior',
        caption: 'Sage Green & Rust Rothko — Study',
        focalPoint: '35% 44%',
      },
      {
        src: '/consultancy/doc-images/kix_inuzpk347j8r.webp',
        alt: 'Water Lilies Monet artwork positioned above the master bed',
        caption: 'Water Lilies Monet — Master Bedroom',
        focalPoint: '60% 32%',
      },
      {
        src: '/consultancy/doc-images/kix_axsl6c1893vn.webp',
        alt: 'Dancing Creature Pollock artwork in the guest bedroom',
        caption: 'Dancing Creature Pollock — Guest Bedroom',
        focalPoint: '45% 34%',
      },
      {
        src: '/consultancy/doc-images/kix_itxbp2hvwxhw.webp',
        alt: 'Trees Monet Poplars artwork in the master bedroom entrance',
        caption: 'Trees Monet — Master Bedroom Entrance',
        focalPoint: '65% 42%',
      },
    ],
    overview:
      "Develop a cohesive art collection for a Six Senses residence positioned for luxury rental, with potential resale when market conditions favour a sale. Align the artworks with the brand's nature-led, restorative identity and create distinct experiences across the residence.",
    purpose: {
      heading: 'What did the project need art to achieve?',
      body: "Support restorative living and a distinctive sense of place while strengthening the residence's presentation to prospective luxury tenants and future buyers. Give each zone a considered emotional purpose, connecting individual artworks within one coherent collection that complements the interiors.",
    },
    method: {
      heading: 'How did Art Masons approach the brief?',
      intro:
        'Art Masons began with its Detective Phase™, examining the Six Senses brand’s nature-led, restorative philosophy and the property’s luxury rental objective. Through Strategic Art Integration™, seven artworks were selected and placed to connect the interiors with that identity and respond to the intended experience of each zone.',
      pillars: [
        {
          title: 'Detective Phase™ — Brand & Purpose',
          body: "The Detective Phase™ established the commercial objective: position the residence as a premium luxury rental until market conditions favour a sale. The strategy connected the Six Senses emphasis on wellbeing and sense of place with discerning tenants' expectations, guiding a distinctive home with lasting market appeal.",
        },
        {
          title: 'Strategic Art Integration™ — Rental Appeal',
          body: "Through Strategic Art Integration™, artworks were selected and positioned to enhance the residence's luxury appeal, reinforce the Six Senses identity and create a restorative atmosphere. Each selection considered scale, colour, spatial harmony and emotional impact, supporting a premium rental proposition while maintaining the property's appeal to future buyers.",
        },
        {
          title: 'Power of One™ — Cohesive Identity',
          body: 'Through Power of One™, seven artworks established a shared visual identity while giving each zone its own character and intended experience. Relationships between colour, scale and composition connected the rooms, balancing the continuity of the collection with the different purposes of individual spaces.',
        },
      ],
    },
    evidence: {
      heading: 'What informed the decisions?',
      intro:
        'Research within ARY™ provided context for sense of place, wellbeing and perceived luxury. Evidence on home staging also informed the commercial rationale for presentation to prospective tenants and buyers, without establishing an artwork-specific uplift in property value.',
      stat: '83%',
      statLabel: 'Agents Reporting Easier Buyer Visualisation',
      summary:
        "In NAR's 2025 survey, 83% of buyers' agents said staging made it easier for buyers to visualise a property as their future home.",
      disclaimer:
        'This independent research examines property staging generally, not artwork in isolation. Findings provide supporting context and do not represent measured outcomes at Six Senses Residences.',
      source: 'National Association of Realtors (NAR) — 2025 Profile of Home Staging',
      sourceUrl: 'https://www.nar.realtor/research-and-statistics/research-reports/profile-of-home-staging',
      sourceLabel: 'nar.realtor',
    },
    outcome: {
      heading: 'What was achieved?',
      lead: 'The seven artworks established a connected visual identity across the residence, with individual rooms given their own character and intended atmosphere for everyday living.',
      body: "The collection connects individual zones within a luxury residential identity, balancing a welcoming sense of home with the owner's commercial objectives. Its presentation is informed by independent research; tenancy and resale effects have not been measured for this project.",
      figureSrc: '/consultancy/doc-images/kix_t8fo6rib0st.webp',
      figureAlt: 'Frankenthaler painting on opposite living room wall at Six Senses Residences',
      figureCaption: 'Frankenthaler — Living Room.',
      figureFocalPoint: '45% 32%',
    },
    founderPerspective: {
      eyebrow: "Founder's Perspective",
      heading: 'Behind the Curation with Rosie Hussain',
      intro:
        'Moving from the completed architectural installations to the thinking behind each placement, Rosie shares how Strategic Art Integration™ shaped the restorative experience across the residence.',
      items: [
        {
          type: 'photo',
          title: 'Standing Beside the Pollock',
          subtitle: "Introducing Rosie's personal involvement in the artwork installation.",
          src: '/consultancy/doc-images/kix_8eybhr5wox7f.webp',
          aspect: 'portrait',
        },
        {
          type: 'video',
          title: 'Founder Walkthrough Video',
          subtitle:
            'Rosie walking through the property, explaining the artwork selections, their positioning and the thinking behind the project.',
          src: '/video/six-senses-walkthrough.mp4',
          poster: '/consultancy/figma/six-senses-walkthrough-poster.webp',
          aspect: 'portrait',
        },
        {
          type: 'video',
          title: "Founder's Perspective — Speaking to Camera",
          subtitle:
            'Rosie explaining the philosophy behind Art Masons and how art shapes the experience of a space beyond decoration.',
          src: '',
          poster: '/consultancy/figma/rosie-portrait.webp',
          aspect: 'landscape',
        },
        {
          type: 'photo',
          title: 'Restorative Stillness',
          subtitle:
            'Connecting the project to the calm, restorative environment of Six Senses Palm Jumeirah.',
          src: '/consultancy/doc-images/kix_sznmf5wvdvij.webp',
          aspect: 'portrait',
        },
      ],
    },
    nextCaseStudy: {
      title: 'Emirates Hills — Dubai',
      subtitle: 'Luxury Residential | Investment & Property Differentiation',
      href: '/case-study-emirates-hills',
    },
  },
  {
    slug: 'emirates-hills',
    href: '/case-study-emirates-hills',
    sectorSlug: 'residential',
    sectorName: 'Residential',
    sectorHref: '/research-library',
    title: 'Emirates Hills — Dubai',
    subtitle: 'The Artful Abode — Art as a Strategic Multiplier',
    location: 'Dubai, United Arab Emirates',
    sectorDetail: 'Residential',
    approach: 'Strategic Art Integration™',
    gallery: [
      {
        src: '/consultancy/doc-images/i_4.webp',
        alt: 'Grand living room at Emirates Hills villa with curated hero artwork',
        caption: 'Grand Living Room — Primary Hero',
        focalPoint: '50% 45%',
      },
      {
        src: '/consultancy/doc-images/i_5.webp',
        alt: 'Lounge looking towards the formal dining room showing artwork sightlines',
        caption: 'Lounge Looking Towards Dining',
        focalPoint: '50% 45%',
      },
      {
        src: '/consultancy/doc-images/i_6.webp',
        alt: 'Formal dining room with integrated framed artworks',
        caption: 'Formal Dining Room',
        focalPoint: '50% 42%',
      },
      {
        src: '/consultancy/doc-images/i_7.webp',
        alt: 'Rothko gallery corridor connecting formal living zones',
        caption: 'Rothko Gallery Corridor',
        focalPoint: '45% 36%',
      },
      {
        src: '/consultancy/doc-images/i_8.webp',
        alt: 'Monet Water Lilies painting in the sunlit conservatory',
        caption: 'Monet Water Lilies — Conservatory',
        focalPoint: '50% 50%',
      },
    ],
    overview:
      'The client acquired an Emirates Hills villa for AED 38 million as an investment, intending to renovate, reposition and sell it to the right luxury buyer. Art Masons was commissioned to give the residence a memorable artistic identity that would differentiate its presentation.',
    purpose: {
      heading: 'What did the project need art to achieve?',
      body: 'Use art to establish a distinctive identity for the renovated villa, connecting its formal and informal spaces and helping prospective buyers remember the property.',
    },
    method: {
      heading: 'How did Art Masons approach the brief?',
      intro:
        'Art Masons selected and positioned all 22 artworks, integrating the collection with the residence’s architecture, interior design and sightlines.',
      pillars: [
        {
          title: 'Detective Phase™ — Understanding the Investment Objective',
          body: 'The brief began with the client’s commercial objective: present the renovated property in a way that would resonate with a discerning buyer. Artwork was considered in relation to the scale, circulation and visual character of each space.',
        },
        {
          title: 'Strategic Art Integration™ — 22 Curated Artworks',
          body: 'Art Masons curated and positioned 22 works across the grand living room, lounge, formal dining room, gallery corridor and conservatory. Placement, scale and colour relationships were used to build a cohesive visual journey through the property.',
        },
        {
          title: 'Power of One™ — The Strategic Multiplier',
          body: 'According to the client’s estimate, artwork represented approximately 0.2% of his overall investment budget. Yet the art became one of the most memorable elements of the property, providing a distinct identity that informed its editorial presentation.',
        },
      ],
    },
    evidence: {
      heading: 'What informed the decisions?',
      intro:
        'Independent property-staging research provides context for the importance of presentation and buyer visualisation. It does not isolate the effect of artwork on sale prices.',
      stat: '83%',
      statLabel: 'Buyers’ agents reporting staging helps buyers visualise a property as a future home',
      summary:
        'In the National Association of Realtors’ 2025 Profile of Home Staging, 83% of buyers’ agents said staging helped buyers visualise a property as their future home.',
      disclaimer:
        'The research concerns staging overall, not art specifically, and is not a measurement of this project’s outcome.',
      source: 'National Association of Realtors — 2025 Profile of Home Staging',
      sourceUrl: 'https://www.nar.realtor/research-and-statistics/research-reports/profile-of-home-staging',
      sourceLabel: 'nar.realtor',
    },
    outcome: {
      heading: 'What was achieved?',
      lead: 'The renovated villa was featured in Sotheby’s editorial coverage as The Artful Abode, with its artistic character central to the property’s story. Art Masons’ 22-piece collection helped give the residence a distinctive, memorable identity.',
      body: 'Purchased for AED 38 million, the property subsequently sold for AED 89 million. This commercial outcome reflected renovation, market conditions, positioning and the wider sales process; the increase cannot be attributed to artwork alone. The case demonstrates the potential of a relatively modest art allocation to contribute disproportionately to property identity and differentiation.',
      figureSrc: '/consultancy/doc-images/i_8.webp',
      figureAlt: 'Monet Water Lilies painting inside the conservatory at Emirates Hills',
      figureCaption: 'Monet Water Lilies — Conservatory.',
    },
    nextCaseStudy: {
      title: 'Adina Hotel — Sydney Darling Harbour',
      subtitle: 'Hospitality | Heritage & Sense of Place',
      href: '/case-study-adina',
    },
  },
  {
    slug: 'adina',
    href: '/case-study-adina',
    sectorSlug: 'hospitality',
    sectorName: 'Hospitality',
    sectorHref: '/research-library-hospitality',
    title: 'Adina Hotel Sydney Darling Harbour',
    subtitle: 'A Sense of Place. A Reason to Remember.',
    location: 'Sydney, Australia',
    sectorDetail: 'Hospitality · Hotel',
    approach: 'Strategic Art Integration™',
    gallery: [
      {
        src: '/consultancy/doc-images/kix_z0lp9gwpdkoi.webp',
        alt: 'Adina Hotel Sydney Darling Harbour dining area featuring curated bold orange and figurative artworks',
        caption: 'Dining Area — Primary Hero',
      },
      {
        src: '/consultancy/doc-images/i_0.webp',
        alt: 'Communal waiting area demonstrating the relationship between artwork, shared spaces and guest wellbeing',
        caption: 'Communal Waiting Area',
      },
      {
        src: '/consultancy/doc-images/i_2.webp',
        alt: 'Guest suite lounge overlooking Darling Harbour with integrated blue-and-ochre landscape painting',
        caption: 'Guest Suite Lounge',
      },
      {
        src: '/consultancy/doc-images/i_3.webp',
        alt: 'Guest bedroom featuring Australian wool shearing heritage artwork connecting local history to the space',
        caption: 'Heritage & Sense of Place — Guest Suite',
      },
    ],
    overview:
      "Develop a cohesive art strategy that responds to the hotel's location, architectural character and guest profile. Integrate artwork throughout public spaces and private suites to create a consistent visual identity and enrich the experience of each stage of the guest journey.",
    purpose: {
      heading: 'What did the project need art to achieve?',
      body: "Establish a distinctive sense of place inspired by Sydney's Darling Harbour, foster an emotional connection between guests and their surroundings, and create memorable visual experiences that enhance spatial recognition, wellbeing and the overall guest experience.",
    },
    method: {
      heading: 'How did Art Masons approach the brief?',
      intro:
        "Art Masons applied Strategic Art Integration™ across the hotel, considering artwork as part of the guest journey from the outset. The approach connected Darling Harbour's identity with the architecture and the needs of guests. Selection, scale and placement were assessed against the purpose of each space and the collection as a whole.",
      pillars: [
        {
          title: 'Selection Guided by Place',
          body: "Artworks were chosen for how they reflect Darling Harbour's heritage and identity, and for how they work together as one collection, so that each piece contributes to a consistent visual identity rather than standing alone.",
        },
        {
          title: 'Placement Shaped by Each Space',
          body: 'Every work was placed for the role it plays where it hangs. Large statement pieces anchor the lobby lounge and give guests a clear moment of arrival, while the works in the guest suites are scaled to the living, dining and sleeping areas they belong to.',
        },
        {
          title: 'A Connected Guest Journey',
          body: 'From the public spaces to the private suites, the collection carries one visual narrative through the property. Distinctive artworks act as recognisable landmarks that help guests orient themselves and remember the spaces they move through, linking the experience of arrival with the experience of the room.',
        },
      ],
    },
    evidence: {
      heading: 'What informed the decisions?',
      intro:
        'The strategy was informed by selected research within the Art Masons Research Library™ (ARY™), examining the relationship between art, wellbeing, spatial memory and human experience.',
      stat: '≈22%',
      statLabel: 'Reduction in Cortisol Levels',
      summary:
        "In a study of 50 adults, researchers at King's College London reported an average 22% reduction in cortisol among those viewing original artworks at The Courtauld Gallery.",
      disclaimer:
        'Small study comparing gallery originals with laboratory reprints; setting and authenticity varied together, and findings were not measured at Adina.',
      source:
        "Worrell et al. (2025), King's College London and The Courtauld, co-funded by Art Fund and the Psychiatry Research Trust, with findings reported by The Courtauld.",
      sourceUrl:
        'https://courtauld.ac.uk/news-blogs/2025/first-of-its-kind-study-proves-positive-impact-of-art-on-the-body/',
      sourceLabel: 'courtauld.ac.uk',
    },
    outcome: {
      heading: 'What was achieved?',
      lead: "The art strategy brought together location, architecture and curated artworks to establish a cohesive visual narrative throughout the hotel's public spaces and private suites.",
      body: 'Through considered placement and visual storytelling, the artworks contribute to a recognisable identity across guest spaces. They create opportunities for engagement and spatial orientation, connecting individual rooms and public areas within a memorable hospitality experience.',
      figureSrc: '/consultancy/doc-images/i_0.webp',
      figureAlt: 'Artwork integrated within Adina Hotel communal waiting area',
      figureCaption: 'Communal Waiting Area.',
    },
    nextCaseStudy: {
      title: 'The All England Practice — Dubai',
      subtitle: 'Healthcare & Wellbeing | Patient Experience',
      href: '/case-study-all-england-practice',
    },
  },
  {
    slug: 'all-england-practice',
    href: '/case-study-all-england-practice',
    sectorSlug: 'healthcare-wellbeing',
    sectorName: 'Healthcare & Wellbeing',
    sectorHref: '/research-library-healthcare-wellbeing',
    title: 'The All England Practice, Dubai',
    subtitle: 'Restorative art supporting dignity in patient care.',
    location: 'Dubai, United Arab Emirates',
    sectorDetail: 'Healthcare & Wellbeing — Clinic',
    approach: 'Strategic Art Integration™',
    gallery: [
      {
        src: '/consultancy/doc-images/kix_1y8tjh5rqomb.webp',
        alt: 'The All England Practice marble reception desk integrated with bespoke golden abstract artwork',
        caption: 'Practice Reception — Primary Hero',
        focalPoint: '65% 42%',
      },
      {
        src: '/consultancy/doc-images/kix_48uk3em38aac.webp',
        alt: 'Clinical corridor with integrated artwork creating architectural continuity',
        caption: 'Corridor — Patient Journey',
        focalPoint: '60% 42%',
      },
      {
        src: '/consultancy/doc-images/kix_2nyt3aqa20lw.webp',
        alt: 'Patient treatment room designed for calm reassurance through visual art',
        caption: 'Patient Treatment Room',
        focalPoint: '50% 42%',
      },
    ],
    overview:
      "Develop an art strategy for a private general practice clinic that supports calm, dignity and comfort. Align artwork selection and placement with the practice's ethos, considering how patients, families and staff experience the environment throughout their time in the clinic.",
    purpose: {
      heading: 'What did the project need art to achieve?',
      body: 'Bring reassurance and dignity to the experience of care for patients, families and staff. Use art to offer positive distraction, introduce visual warmth and make clinical spaces feel welcoming, while respecting the different emotional needs of people using the practice.',
    },
    method: {
      heading: 'How did Art Masons approach the brief?',
      intro:
        'Art Masons approached The All England Practice through Strategic Art Integration™, beginning with the emotional needs of patients, visitors and staff. The strategy considered how each clinical space was experienced, then guided artwork selection and placement to introduce calm, warmth and positive distraction. Each artwork was considered for its contribution to a welcoming, human-centred environment.',
      pillars: [
        {
          title: 'Understanding the Patient Experience',
          body: 'We considered how patients, visitors and staff experience the practice, identifying opportunities for art to provide reassurance and positive distraction. This guided a visual approach intended to make waiting, consultation and staff areas feel warmer, more welcoming and emotionally comfortable.',
        },
        {
          title: 'Purposeful Artwork Selection',
          body: 'Artworks were selected for their calming qualities, visual warmth and suitability for a clinical setting. Colour, subject matter and composition were considered together, with each selection intended to offer positive distraction and contribute to a reassuring experience for patients, visitors and staff.',
        },
        {
          title: 'Strategic Artwork Placement',
          body: 'Each artwork was positioned with careful consideration of the space, its function and the people experiencing it. Placement, scale and visual impact were balanced to introduce warmth and reassurance, provide moments of positive distraction and create a cohesive, calming atmosphere throughout the practice.',
        },
      ],
    },
    evidence: {
      heading: 'What informed the decisions?',
      intro:
        'Independent research within the Art Masons Research Library™ (ARY™) informed the selection and placement of artworks. The cited gallery study provides contextual evidence and does not establish patient outcomes at the practice.',
      stat: '30%',
      statLabel: 'Reduction in Salivary IL-6',
      summary:
        "The Courtauld's 2025 study announcement reported an approximately 30% reduction in salivary IL-6 among healthy adults viewing gallery originals, compared with their pre-viewing levels.",
      disclaimer:
        'Small gallery-versus-laboratory study in healthy adults; it cannot isolate setting from authenticity or establish clinical benefits at this practice.',
      source:
        "The Courtauld (28 October 2025), reporting King's College London research co-funded by Art Fund and the Psychiatry Research Trust.",
      sourceUrl:
        'https://courtauld.ac.uk/news-blogs/2025/first-of-its-kind-study-proves-positive-impact-of-art-on-the-body/',
      sourceLabel: 'courtauld.ac.uk',
    },
    outcome: {
      heading: 'What was achieved?',
      lead: 'The completed art integration brought warmth, visual character and cohesion to The All England Practice, making its clinical spaces feel more welcoming and thoughtfully considered.',
      body: "Strategic Art Integration™ aligned artworks with patient pathways and the clinic's ethos. An ongoing study is examining how patients interact with the environment, creating opportunities to learn from their experience; patient outcomes have not yet been established.",
      figureSrc: '/consultancy/doc-images/kix_2nyt3aqa20lw.webp',
      figureAlt: 'Artwork integrated into the treatment room at The All England Practice',
      figureCaption: 'Treatment Room.',
      figureFocalPoint: '50% 42%',
    },
    nextCaseStudy: {
      title: 'By Modern — Sydney',
      subtitle: 'Workplace | Identity & Engagement',
      href: '/case-study-by-modern',
    },
  },
  {
    slug: 'by-modern',
    href: '/case-study-by-modern',
    sectorSlug: 'workplace',
    sectorName: 'Workplace',
    sectorHref: '/research-library-workplace',
    title: 'By Modern, Sydney',
    subtitle: 'Art That Inspires Creativity and Connection.',
    location: 'Sydney, Australia',
    sectorDetail: 'Workplace',
    approach: 'Strategic Art Integration™',
    gallery: [
      {
        src: '/consultancy/doc-images/i_13.webp',
        alt: 'Open-plan studio office anchored by a large Pollock-inspired abstract painting',
        caption: 'Open-Plan Office — Primary Hero',
        focalPoint: '38% 36%',
      },
      {
        src: '/consultancy/doc-images/i_14.webp',
        alt: 'Executive boardroom featuring large contemporary artwork',
        caption: 'Boardroom',
        focalPoint: '50% 38%',
      },
      {
        src: '/consultancy/doc-images/i_15.webp',
        alt: 'Private office with framed artwork tailored to focused individual work',
        caption: 'Private Office',
        focalPoint: '50% 46%',
      },
      {
        src: '/consultancy/doc-images/i_16.webp',
        alt: 'Office reception establishing arrival experience and corporate identity',
        caption: 'Office Reception',
        focalPoint: '50% 50%',
      },
    ],
    overview:
      'Develop an art strategy that reflects By Modern’s creative identity and complements its contemporary office environment. Integrate expressive artwork as a purposeful architectural feature, creating visual energy, encouraging inspiration and engagement, and contributing to a distinctive workplace experience for employees and visitors.',
    purpose: {
      heading: 'What did the project need art to achieve?',
      body: 'Establish an inspiring workplace atmosphere through expressive art that reflects the studio’s creative character, creates a distinctive focal point, and encourages curiosity, conversation and connection. The intention was to make the office feel more engaging for employees and visitors while complementing its contemporary design.',
    },
    method: {
      heading: 'How did Art Masons approach the brief?',
      intro:
        "Art Masons approached By Modern through Strategic Art Integration™, beginning with the studio's creative identity and the experience of its people. The strategy considered the architecture, daily use and opportunities for visual engagement. An expressive abstract work was selected to complement the interior, introduce movement and provide a shared point of interest.",
      pillars: [
        {
          title: 'Understanding Workplace Identity',
          body: 'We considered how the studio’s creative identity, architecture and everyday working patterns could be reflected through art. The approach focused on creating a distinctive visual experience that would complement the contemporary interior, stimulate curiosity and reinforce the character of a design-led workplace.',
        },
        {
          title: 'Purposeful Artwork Selection',
          body: 'A large Pollock-inspired abstract artwork was selected for its expressive movement, dynamic composition and visual energy. Its scale and character were considered in relation to the contemporary office interior, creating a distinctive focal point designed to stimulate curiosity, encourage creative thinking and reinforce the studio’s design-led identity.',
        },
        {
          title: 'Strategic Placement and Workplace Identity',
          body: "The artwork's scale and positioning were considered alongside office sightlines and everyday movement. This brought the composition into dialogue with the architecture, making it visible within daily working routines and connecting its expressive character with By Modern's design identity.",
        },
      ],
    },
    evidence: {
      heading: 'What informed the decisions?',
      intro:
        'The approach was informed by research within the Art Masons Research Library™ (ARY™), exploring the relationship between visual art, employee wellbeing, creativity and cognitive engagement. These insights helped guide purposeful artwork selection and placement within the workplace.',
      stat: '69%',
      statLabel: 'Positive Workplace Wellbeing Perceptions',
      summary:
        'In a commissioned UK survey reported in 2022, 69% of respondents agreed that interesting, visually attractive workplace art contributes to their wellbeing.',
      disclaimer:
        'This independent survey reflects respondents’ perceptions of workplace wellbeing. The findings were not measured at By Modern or any Art Masons project.',
      source:
        'Art of the Workplace (2022), Brookfield Properties and The School of Life, with UK survey research conducted by Perspectus Global.',
      sourceUrl:
        'https://creativelandtrust.org/wp-content/uploads/2022/12/Art-of-The-Workplace_Brookfield-Properties-x-The-School-of-L.pdf',
      sourceLabel: 'creativelandtrust.org',
    },
    outcome: {
      heading: 'What was achieved?',
      lead: "The completed installation translated the studio's creative character into its working environment, giving the office a more distinctive identity and a stronger sense of personality.",
      body: 'The installation introduces a shared point of interest into the working day, inviting employees and visitors to pause, reflect and converse. Employee research is planned, with its effects on wellbeing and performance still to be evaluated.',
      figureSrc: '/consultancy/doc-images/i_14.webp',
      figureAlt: 'Artwork integrated within the collaborative boardroom at By Modern Sydney',
      figureCaption: 'Boardroom.',
      figureFocalPoint: '50% 38%',
    },
    nextCaseStudy: {
      title: 'Medical Staff & Student Accommodation — Sydney',
      subtitle: 'Education | Belonging & Wellbeing',
      href: '/case-study-medical-accommodation',
    },
  },
  {
    slug: 'medical-accommodation',
    href: '/case-study-medical-accommodation',
    sectorSlug: 'education',
    sectorName: 'Education',
    sectorHref: '/research-library-education',
    title: 'Medical Staff & Student Accommodation — Sydney',
    subtitle: 'A Home Away From Home',
    location: 'Sydney, Australia',
    sectorDetail: 'Education',
    approach: 'Strategic Art Integration™',
    gallery: [
      {
        src: '/consultancy/doc-images/kix_at58n41pj0ad.webp',
        alt: 'Reception area featuring warm timber wall and large orange abstract artwork',
        caption: 'Reception Area — Primary Hero',
        focalPoint: '65% 46%',
      },
      {
        src: '/consultancy/doc-images/i_18.webp',
        alt: 'Student breakout communal area with integrated calming landscape painting',
        caption: 'Student Breakout Area',
        focalPoint: '50% 50%',
      },
      {
        src: '/consultancy/doc-images/i_19.webp',
        alt: 'Open-plan student accommodation lounge and dining area with framed artwork',
        caption: 'Student Accommodation Lounge & Dining Area',
        focalPoint: '50% 50%',
      },
    ],
    overview:
      'Create a welcoming home away from home for medical staff and students living away from their families. Support emotional wellbeing, rest and restoration, reduce isolation and help address student dropout rates, while shaping an environment intended to encourage learning, concentration and belonging.',
    purpose: {
      heading: 'What did the project need art to achieve?',
      body: 'Use art to create a reassuring sense of home, belonging and emotional connection for medical staff and students living away from familiar surroundings. Support rest and restoration after demanding days, encourage concentration and learning, and create an environment that promotes wellbeing, social connection and student retention.',
    },
    method: {
      heading: 'How did Art Masons approach the brief?',
      intro:
        'Art Masons applied its Detective Phase™ to understand the emotional, social and academic needs of medical staff and students living away from home. Through Strategic Art Integration™, artworks were selected to create a welcoming sense of belonging, support rest and restoration, encourage learning and concentration, and make shared and private spaces feel reassuring, familiar and connected.',
      pillars: [
        {
          title: "Detective Phase™ — Understanding Residents' Needs",
          body: 'The Detective Phase™ considered isolation, academic pressures and demanding medical schedules alongside the challenges of living away from home. These needs shaped the direction for the collection: reassuring private spaces, inviting communal areas and visual settings suited to both study and rest.',
        },
        {
          title: 'Strategic Art Integration™ — Learning & Restoration',
          body: "Through Strategic Art Integration™, artworks were selected for residents' changing needs throughout the day. Calming imagery was intended to support rest in private spaces, while more stimulating compositions offered opportunities for curiosity and engagement. The collection balanced visual comfort with spaces for learning and reflection.",
        },
        {
          title: 'Power of One™ — Belonging & Connection',
          body: 'Through Power of One™, anchor works connected study, rest and communal spaces within a shared visual identity. Each zone had its own cognitive or emotional purpose, while the collection as a whole was intended to create familiarity and a reassuring sense of home.',
        },
      ],
    },
    evidence: {
      heading: 'What informed the decisions?',
      intro:
        "Felsten's (2009) research on students' perceptions of indoor campus spaces featuring nature murals provides context for restorative visual environments. It informs the design rationale without establishing outcomes for this accommodation project.",
      stat: '236',
      statLabel: 'students Students Assessing Restorative Potential',
      summary:
        "In Felsten's study of 236 students, photographs of campus settings with dramatic nature murals, especially water scenes, received higher perceived-restorativeness ratings than settings without nature views.",
      disclaimer:
        "Students rated photographs of hypothetical settings after imagining mental fatigue. Findings concern perceived restorative potential, not measured recovery, academic performance or this project's outcomes.",
      source:
        'Felsten, G. (2009). Where to take a study break on the college campus: An attention restoration theory perspective. Journal of Environmental Psychology, 29(1), 160–167.',
      sourceUrl: 'https://doi.org/10.1016/j.jenvp.2008.11.006',
      sourceLabel: 'doi.org/10.1016/j.jenvp.2008.11.006',
    },
    outcome: {
      heading: 'What was achieved?',
      lead: 'The collection connected study, rest and communal areas through a shared visual identity, giving the accommodation warmth and a more considered relationship between its different spaces.',
      body: 'The collection gives private and communal spaces a cohesive identity, creating opportunities for reflection, social connection and intellectual engagement. These are intended benefits; changes in wellbeing, learning or student retention have not been measured for this project.',
      figureSrc: '/consultancy/doc-images/i_18.webp',
      figureAlt: 'Student breakout area with integrated artwork encouraging social connection',
      figureCaption: 'Student Breakout Area.',
    },
    nextCaseStudy: {
      title: 'The Treasury — Whitby',
      subtitle: 'Retail & Commercial | Heritage & Guest Experience',
      href: '/case-study-treasury',
    },
  },
  {
    slug: 'treasury',
    href: '/case-study-treasury',
    sectorSlug: 'retail-commercial',
    sectorName: 'Retail & Commercial',
    sectorHref: '/research-library-retail-commercial',
    title: 'The Treasury, Whitby',
    subtitle: "Whitby's heritage told through art and place.",
    location: 'Whitby, United Kingdom',
    sectorDetail: 'Retail & Commercial — Restaurant & Bar (Food & Beverage)',
    approach: 'Strategic Art Integration™',
    gallery: [
      {
        src: '/consultancy/doc-images/kix_m7f4pi5w7v1q.webp',
        alt: "Old Bank Manager's Room fireplace wall featuring The Storm on the Sea of Galilee",
        caption: "Old Bank Manager's Room (Fireplace) — Primary Hero",
        focalPoint: '55% 36%',
      },
      {
        src: '/consultancy/doc-images/kix_pk4936lzlfub.webp',
        alt: "Opposite wall of Old Bank Manager's Room featuring The Card Players artwork",
        caption: "Old Bank Manager's Room — Card Players",
        focalPoint: '50% 30%',
      },
      {
        src: '/consultancy/doc-images/kix_ewcvsbgxgehu.webp',
        alt: 'Dog-friendly hospitality space featuring Victorian greyhound portrait',
        caption: 'Dog-Friendly Room',
        focalPoint: '50% 26%',
      },
      {
        src: '/consultancy/doc-images/kix_x01mxqxu6bg3.webp',
        alt: 'Historic stone exterior facade of The Treasury building in Whitby at dusk',
        caption: 'The Treasury — External Heritage Facade',
        focalPoint: '50% 48%',
      },
    ],
    overview:
      "Develop an art strategy for The Treasury's bar, lounge and restaurant interiors, celebrating Whitby's maritime and Victorian heritage through purposeful artwork selection and placement. Create distinctive experiences across the different rooms, encouraging curiosity, conversation, customer engagement and return visits.",
    purpose: {
      heading: 'What did the project need art to achieve?',
      body: "Bring Whitby's history to life through artworks that tell different stories across the venue. From maritime heritage and unsung heroes to Victorian cultural influences, establish an authentic sense of place, invite guests to explore and linger, and make The Treasury a destination worth revisiting.",
    },
    method: {
      heading: 'How did Art Masons approach the brief?',
      intro:
        "Art Masons began with its Detective Phase™, researching Whitby's maritime history, Victorian heritage and the people who shaped the town. Through Strategic Art Integration™, these discoveries informed artwork selection and placement across the bar, lounge and restaurant, giving individual rooms distinct stories within a connected experience of local heritage.",
      pillars: [
        {
          title: 'Detective Phase™ — Heritage & Identity',
          body: "The Detective Phase™ explored Whitby's maritime history, Victorian influences and unsung heroes, identifying stories suited to different rooms. This research established the narrative direction for artwork selection, connecting the venue's individual spaces with the town's wider cultural identity.",
        },
        {
          title: 'Strategic Art Integration™ — Guest Experience',
          body: "In the former bank manager's office, The Storm on the Sea of Galilee and The Card Players evoke maritime life and everyday stories. The Boot Room's portrait of Queen Victoria's dog connects Victorian heritage with Whitby's jet industry, giving each room a point of discovery.",
        },
        {
          title: 'Power of One™ — Shared Heritage',
          body: "Power of One™ connected the room narratives through Whitby's maritime history, Victorian heritage and unsung heroes. Each room offers a different story to discover, while the collection forms a recognisable whole, inviting curiosity, conversation and a deeper connection with The Treasury.",
        },
      ],
    },
    evidence: {
      heading: 'What informed the decisions?',
      intro:
        'Research within ARY™ informed the focus on guest experience and perceived value. The restaurant-aesthetics review below provided broader context for the setting, while increased spending and repeat visits remained commercial objectives rather than measured project outcomes.',
      stat: '2021',
      statLabel: 'review Restaurant Aesthetics & Guest Behaviour',
      summary:
        'A 2021 literature review explored aesthetic guest experiences in restaurants, including how the dining environment can shape pleasure, memorable experiences and behavioural intentions.',
      disclaimer:
        'This research examines restaurant aesthetics broadly, not artwork in isolation. Findings inform the design strategy but do not represent measured commercial results for The Treasury.',
      source:
        'Marković, S., Dorčić, J., Rašan, D., Bucić, B. & Blažić, M. (2021). Aesthetic Guest Experience in Restaurant: A State-of-the-Art Review. EMAN Selected Papers, pp. 135–148.',
      sourceUrl: 'https://doi.org/10.31410/EMAN.S.P.2021.135',
      sourceLabel: 'doi.org/10.31410/EMAN.S.P.2021.135',
    },
    outcome: {
      heading: 'What was achieved?',
      lead: "Artworks were integrated across the bar, lounge and restaurant to express Whitby's heritage through connected room stories, giving each space its own point of discovery.",
      body: 'At the launch, a reel explaining the historical reasoning behind the artworks drew strong guest interest. This observed response offers qualitative evidence of curiosity and engagement; effects on spending, visit duration and repeat patronage have not been measured.',
      figureSrc: '/consultancy/doc-images/kix_pk4936lzlfub.webp',
      figureAlt: "The Card Players painting in the Old Bank Manager's Room at The Treasury",
      figureCaption: "Old Bank Manager's Room — Card Players.",
      figureFocalPoint: '50% 30%',
    },
    nextCaseStudy: {
      title: 'Six Senses Residences — The Palm Jumeirah, Dubai',
      subtitle: 'Luxury Residential | Wellbeing & Rental Positioning',
      href: '/case-study-six-senses',
    },
  },
];

export const CONSULTANCY_CAROUSEL_SLIDES = [
  {
    number: '01.',
    title: 'Six Senses, Palm Jumeirah, Dubai',
    category: 'Luxury Residential',
    metrics: [
      { label: 'Luxury Rental Positioning', value: '83%' },
      { label: 'Buyer Visualization', value: '49%' },
    ],
    tagline: 'Reduced Market Time',
    href: '/case-study-six-senses',
    imageSrc: '/consultancy/doc-images/kix_t8fo6rib0st.webp',
    imageAlt: 'Frankenthaler Dark Green artwork integrated into Six Senses Palm Jumeirah living room',
    imagePosition: '35% center',
  },
  {
    number: '02.',
    title: 'Adina Hotel, Darling Harbour, Sydney',
    category: 'Hospitality · Heritage & Guest Experience',
    metrics: [
      { label: 'Lower Cortisol', value: '22%' },
      { label: 'Lower Inflammation', value: '30%' },
    ],
    tagline: 'Where heritage becomes an experience and art connects place, memory and wellbeing.',
    href: '/case-study-adina',
    imageSrc: '/consultancy/doc-images/kix_z0lp9gwpdkoi.webp',
    imageAlt: 'Adina Hotel Sydney Darling Harbour dining area with bold figurative painting',
    imagePosition: '84% 35%',
  },
  {
    number: '03.',
    title: 'The All England Practice, Dubai',
    category: 'Healthcare & Wellbeing',
    metrics: [
      { label: 'Patients Surveyed', value: '210' },
      { label: 'Feeling Better', value: '84%' },
    ],
    tagline: 'Beyond aesthetics — art bringing reassurance, dignity and humanity into the patient experience.',
    href: '/case-study-all-england-practice',
    imageSrc: '/consultancy/doc-images/kix_48uk3em38aac.webp',
    imageAlt: 'The All England Practice clinical corridor with warm golden abstract artwork',
    imagePosition: '68% center',
  },
];

export function getSectorBySlug(slug: SectorSlug): SectorData {
  return RESEARCH_SECTORS.find((s) => s.slug === slug) ?? RESEARCH_SECTORS[0];
}

export function getCaseStudyBySlug(slug: CaseStudySlug): CaseStudyData {
  return CASE_STUDIES.find((c) => c.slug === slug) ?? CASE_STUDIES[0];
}

