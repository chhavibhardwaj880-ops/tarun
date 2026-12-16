import 'dotenv/config';
import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  articles,
  categories,
  enquiries,
  media,
  newsletter,
  services,
  siteSettings,
} from './schema.ts';

const HERO_IMG = '/src/assets/images/hero_transatlantic_bridge_1797397283659.jpg';
const UK_BOOKSHOP_IMG = '/src/assets/images/article_uk_heritage_1797397284104.jpg';
const USA_VILLAGE_IMG = '/src/assets/images/article_usa_lifestyle_1797397284223.jpg';
const CULINARY_IMG = '/src/assets/images/article_culinary_culture_1797397283056.jpg';
const CORNWALL_IMG = '/src/assets/images/article_travel_coast_1797397284788.jpg';
const STUDIO_IMG = '/src/assets/images/article_digital_strategy_1797397287316.jpg';

export async function runSeedIfNeeded(): Promise<void> {
  // Default site settings
  await db
    .insert(siteSettings)
    .values({
      key: 'default',
      siteName: 'Cultural Bridge Global',
      tagline: 'Connecting people, cultures, and businesses across the UK and United States.',
      contactEmail: 'hello@culturalbridgeglobal.com',
      londonOffice: '14 Bloomsbury Square, London WC1A 2LP',
      newYorkOffice: '228 West 10th Street, New York, NY 10014',
      defaultSeoTitle: 'Cultural Bridge Global – UK & USA Culture and Marketing',
      defaultSeoDescription:
        'Explore UK and USA culture, travel, food, education, and lifestyle guides alongside cross-cultural digital marketing services from Cultural Bridge Global.',
      socialInstagram: 'https://instagram.com/culturalbridgeglobal',
      socialLinkedin: 'https://linkedin.com/company/culturalbridgeglobal',
      socialYoutube: 'https://youtube.com/@culturalbridgeglobal',
      socialPinterest: 'https://pinterest.com/culturalbridgeglobal',
      socialFacebook: 'https://facebook.com/culturalbridgeglobal',
    })
    .onConflictDoNothing();

  // Check if categories already exist before seeding core catalog
  const existingCats = await db.select({ count: sql<number>`count(*)::int` }).from(categories);
  if ((existingCats[0]?.count ?? 0) === 0) {
    await db
      .insert(categories)
      .values([
        {
          name: 'Culture & Traditions',
          slug: 'culture-traditions',
          description: 'Heritage, etiquette, festivals, literature, and everyday customs shaping Britain and America.',
        },
        {
          name: 'Travel & Tourism',
          slug: 'travel-tourism',
          description: 'Seasonal itineraries, coastal routes, historic cities, and practical transatlantic travel notes.',
        },
        {
          name: 'Food & Lifestyle',
          slug: 'food-lifestyle',
          description: 'Regional tables, café rituals, neighbourhoods, architecture, and daily living on both shores.',
        },
        {
          name: 'Education & Opportunities',
          slug: 'education-opportunities',
          description: 'University comparisons, fellowships, scholarships, and career pathways across the UK and USA.',
        },
        {
          name: 'News & Insights',
          slug: 'news-insights',
          description: 'Dispatches covering transatlantic trends, cultural exchange, and international business shifts.',
        },
        {
          name: 'Blog',
          slug: 'blog',
          description: 'Essays, field notes, and reader conversations from our London and New York editors.',
        },
        {
          name: 'Marketing',
          slug: 'marketing',
          description: 'Cross-cultural brand positioning, organic search strategy, and digital growth insights.',
        },
      ])
      .onConflictDoNothing();
  }

  const allCats = await db.select().from(categories);
  const catBySlug = new Map<string, number>();
  for (const c of allCats) {
    catBySlug.set(c.slug, c.id);
  }

  // Seed media catalog
  const existingMedia = await db.select({ count: sql<number>`count(*)::int` }).from(media);
  if ((existingMedia[0]?.count ?? 0) === 0) {
    await db.insert(media).values([
      {
        fileName: 'River Thames Twilight Bridge',
        fileUrl: HERO_IMG,
        fileType: 'image/jpeg',
        altText: 'Wide twilight view of London stone bridges and Parliament glowing across the River Thames',
      },
      {
        fileName: 'Bloomsbury Georgian Bookshop',
        fileUrl: UK_BOOKSHOP_IMG,
        fileType: 'image/jpeg',
        altText: 'Rain-slicked cobbled lane and warm independent bookshop facade in Bloomsbury, London',
      },
      {
        fileName: 'West Village Autumn Brownstones',
        fileUrl: USA_VILLAGE_IMG,
        fileType: 'image/jpeg',
        altText: 'Sunlit New York West Village brownstone street with amber autumn leaves and sidewalk cafe',
      },
      {
        fileName: 'Transatlantic Tea & Pour-Over',
        fileUrl: CULINARY_IMG,
        fileType: 'image/jpeg',
        altText: 'British stoneware teapot and warm scones paired with American pour-over coffee on weathered oak',
      },
      {
        fileName: 'Cornwall Atlantic Coastal Path',
        fileUrl: CORNWALL_IMG,
        fileType: 'image/jpeg',
        altText: 'Golden hour coastal trail winding along rugged cliffs in Cornwall overlooking the Atlantic',
      },
      {
        fileName: 'Editorial Strategy Studio',
        fileUrl: STUDIO_IMG,
        fileType: 'image/jpeg',
        altText: 'Sunlit creative strategy studio with tall mullioned windows and oak conference table',
      },
    ]);
  }

  // Seed services
  const existingServices = await db.select({ count: sql<number>`count(*)::int` }).from(services);
  if ((existingServices[0]?.count ?? 0) === 0) {
    await db
      .insert(services)
      .values([
        {
          numberLabel: '01',
          title: 'Transatlantic SEO & Organic Growth',
          slug: 'transatlantic-seo-organic-growth',
          summary:
            'Search architecture, regional keyword localisation (UK vs US spelling and intent), and technical audits that earn durable organic traffic.',
          description:
            'Search intent shifts subtly between London and Chicago. A British reader searches for holiday itineraries and university courses, while an American audience queries vacation guides and graduate programs. We structure dual-region content hubs, hreflang signals, Schema.org markup, and editorial topic clusters so your brand ranks where buying decisions begin.',
          deliverables:
            'Technical SEO audit, UK/US keyword taxonomy, On-page editorial optimisation, Structured data implementation, Monthly ranking & pipeline reporting',
          outcomeMetric: '+142% Qualified Organic Traffic in 6 Months',
          status: 'active',
          sortOrder: 1,
        },
        {
          numberLabel: '02',
          title: 'Cross-Cultural Content Strategy',
          slug: 'cross-cultural-content-strategy',
          summary:
            'Editorial magazines, brand narratives, and thought-leadership calendars crafted to resonate naturally with British and American readers.',
          description:
            'Audiences quickly spot literal translations of tone. Direct, energetic headlines that convert in New York can read as overstated in Edinburgh, while understated British copy can miss urgency in San Francisco. Our editors shape cohesive brand voices, pillar essays, and social scripts tailored to both sides of the Atlantic.',
          deliverables:
            'Regional tone-of-voice guide, Quarterly editorial calendar, Long-form SEO articles, Newsletter architecture, Executive thought leadership',
          outcomeMetric: '3.4× Average Reader Engagement Depth',
          status: 'active',
          sortOrder: 2,
        },
        {
          numberLabel: '03',
          title: 'Lead Generation & Paid Acquisition',
          slug: 'lead-generation-paid-acquisition',
          summary:
            'Measured search and social campaigns across LinkedIn, Instagram, Google, and Pinterest built to capture qualified B2B and consumer enquiries.',
          description:
            'We pair disciplined audience segmentation with crisp landing pages designed for high conversion without clutter. Every campaign is tracked from first click through qualified enquiry, allowing you to reallocate spend toward the cities, demographics, and creative formats that generate genuine revenue.',
          deliverables:
            'Paid search & LinkedIn setup, Creative direction & copy variants, Dedicated landing page builds, Conversion tracking & attribution, Bi-weekly optimisation reviews',
          outcomeMetric: '2.8× Return on Ad Spend Across UK & US',
          status: 'active',
          sortOrder: 3,
        },
        {
          numberLabel: '04',
          title: 'Social Media & Brand Partnerships',
          slug: 'social-media-brand-partnerships',
          summary:
            'Consistent editorial presence across Instagram, YouTube, Pinterest, Facebook, and LinkedIn backed by curated transatlantic sponsorships.',
          description:
            'Sustained cultural relevance comes from showing up with perspective rather than noise. We manage full publishing calendars, short-form visual storytelling, community moderation, and brand partnership outreach connecting heritage British makers and American challengers with engaged readership.',
          deliverables:
            'Channel growth roadmap, Editorial design templates, Short-form video briefs, Creator & sponsor coordination, Community reporting',
          outcomeMetric: '+68% Direct Brand Enquiries Year-over-Year',
          status: 'active',
          sortOrder: 4,
        },
      ])
      .onConflictDoNothing();
  }

  // Seed articles
  const existingArticles = await db.select({ count: sql<number>`count(*)::int` }).from(articles);
  if ((existingArticles[0]?.count ?? 0) === 0) {
    const now = Date.now();
    const day = 86400000;
    await db
      .insert(articles)
      .values([
        {
          title: 'Two Cities, One Conversation: Navigating London and New York in 2027',
          slug: 'two-cities-one-conversation-london-new-york',
          excerpt:
            'From workplace etiquette and neighbourhood pace to how brands earn loyalty, an editorial field guide to the quiet differences between Britain and America.',
          content: `People often assume the United Kingdom and the United States share a single cultural operating system because they share a language. Spend a fortnight splitting meetings between Bloomsbury and SoHo, and that assumption quickly unravels in fascinating ways.

In London, conversational restraint functions as a form of politeness. Colleagues often frame strong opinions as modest suggestions, allowing room for consensus without forcing an abrupt yes or no. In New York, clarity is the greater courtesy: direct feedback signals respect for your counterpart's time.

## How Daily Rhythm Shapes Consumer Trust

The distinction extends well beyond boardrooms into everyday city life. Neighbourhood loyalty in Britain frequently grows through repetition—a corner bookshop, a local bakery, a quiet pub visited on the same evening each week. Across American metros, hospitality thrives on visible warmth, adaptability, and service designed to feel effortless from the very first visit.

> Understanding a shared language is only the beginning; lasting transatlantic trust comes from respecting unspoken expectations.

- Build regional landing pages around authentic local terminology rather than swapping a single currency symbol.
- Match response cadence to the market—British prospects value thoughtful context, while American buyers appreciate crisp next steps.
- Anchor visual storytelling in real places, seasonal rituals, and verifiable outcomes instead of generic stock clichés.

## Designing Between Two Shorelines

Whether you are relocating for postgraduate study, planning a multi-city itinerary, or introducing a brand across the Atlantic, success rewards patience and observation. Pay attention to how people queue, greet, tip, debate, and celebrate. Cultural Bridge Global exists precisely in that space between familiarity and discovery.`,
          featuredImage: HERO_IMG,
          country: 'Both',
          categoryId: catBySlug.get('culture-traditions') ?? null,
          authorName: 'Eleanor Wright',
          status: 'published',
          featured: true,
          readMinutes: 7,
          publishedAt: new Date(now - 2 * day),
          seoTitle: 'London vs New York Cultural Guide | Cultural Bridge Global',
          seoDescription:
            'Explore the practical differences in etiquette, daily rhythm, and communication between London and New York in our transatlantic cultural guide.',
        },
        {
          title: 'Bloomsbury After Rain: Inside London’s Independent Literary Quarter',
          slug: 'bloomsbury-after-rain-london-literary-quarter',
          excerpt:
            'Georgian garden squares, quiet reading rooms, and the independent bookshops keeping central London’s intellectual heritage alive.',
          content: `Most visitors hurry through Bloomsbury on the way to the British Museum, missing the slower geometry of the streets radiating outward from Russell Square. Step off the main thoroughfare after an afternoon shower and the tempo shifts immediately.

## Architecture Built for Walking

Terraced brick townhouses painted with muted timber shutters frame pockets of quiet greenery. Between them sit specialist stationers, antiquarian map dealers, and independent bookshops whose hand-written shelf recommendations carry the weight of genuine reading.

## A Day Itinerary on Foot

- Start at Lamb's Conduit Street for morning filter coffee and independent menswear workshops.
- Spend late morning inside the Sir John Soane's Museum across Lincoln's Inn Fields.
- Browse poetry and translated fiction along Marchmont Street before dusk settles over the cobbled lanes.

> Bloomsbury reminds modern travellers that a great city district rarely needs spectacle to hold your attention.

For students and writers arriving from North America, spending a single quiet afternoon here reveals the understated scholarly rhythm that still defines central London.`,
          featuredImage: UK_BOOKSHOP_IMG,
          country: 'UK',
          categoryId: catBySlug.get('travel-tourism') ?? null,
          authorName: 'Arthur Pendelton',
          status: 'published',
          featured: false,
          readMinutes: 6,
          publishedAt: new Date(now - 5 * day),
          seoTitle: 'Bloomsbury Walking Guide & Bookshops | Cultural Bridge Global',
          seoDescription:
            'Discover London’s Bloomsbury district, independent bookshops, Georgian squares, and a curated walking itinerary for cultural travellers.',
        },
        {
          title: 'Slow Mornings in the West Village: Neighbourhood Rituals of Lower Manhattan',
          slug: 'slow-mornings-west-village-manhattan',
          excerpt:
            'Beneath Manhattan’s grid lies an older village street plan where stoop conversations, corner bakeries, and autumn light set an unhurried tone.',
          content: `Travel south of Fourteenth Street and New York abandons its famously rigid avenues. In the West Village, crooked streets cross at improbable angles, giving every block a distinct pocket of morning light and brick texture.

## Where the City Feels Human-Scaled

Unlike Midtown's glass verticality, these tree-lined blocks sit comfortably at four storeys. Cast-iron railings, carved brownstone stoops, and sidewalk tables turn everyday errands into brief social exchanges with neighbours walking dogs or picking up Saturday papers.

## Essential Stops for First-Time Visitors

- Begin before nine along Bleecker Street while bakery windows are still steaming and foot traffic stays calm.
- Walk west toward the Hudson River Greenway for open water views toward New Jersey.
- Close the afternoon with an unhurried espresso at a corner café where locals linger over notebooks.

For British visitors accustomed to historic terraces, the West Village offers a surprisingly familiar intimacy infused with unmistakable New York momentum.`,
          featuredImage: USA_VILLAGE_IMG,
          country: 'USA',
          categoryId: catBySlug.get('food-lifestyle') ?? null,
          authorName: 'Hannah Brooks',
          status: 'published',
          featured: false,
          readMinutes: 5,
          publishedAt: new Date(now - 7 * day),
          seoTitle: 'West Village Lifestyle Guide, NYC | Cultural Bridge Global',
          seoDescription:
            'Experience the slower side of Lower Manhattan with our guide to West Village brownstones, cafés, and neighbourhood rituals.',
        },
        {
          title: 'Afternoon Tea Meets Pour-Over: How UK and US Café Culture Converged',
          slug: 'afternoon-tea-meets-pour-over-cafe-culture',
          excerpt:
            'Britain’s stoneware teapots and America’s third-wave roasteries are increasingly sharing the same table, redefining hospitality on both coasts.',
          content: `For decades, culinary stereotypes drew a clean dividing line across the Atlantic: Britain belonged to steeped black tea and warm scones, while America ran on endless diner refills and bold single-origin filter coffee. Today, the finest independent cafés in London, Bristol, Brooklyn, and Portland blur that line effortlessly.

## Craft Over Convenience

A new generation of bakers and roasters treats tea with the same provenance rigor once reserved solely for micro-lot coffee. Single-estate Assam sits on menus right beside washed Ethiopian pour-overs, accompanied by cultured butter scones or cardamom knots baked hourly.

> Good hospitality borrows thoughtfully from everywhere while remaining rooted in the season outside its window.

- British tea rooms are adopting sunlit minimalist interiors and shorter tasting flights suited to weekday breaks.
- American roasteries increasingly dedicate late-afternoon service to loose-leaf infusions and ceramic teaware.
- Shared tables without rushed turnover remain the unifying luxury for remote workers and weekend readers alike.`,
          featuredImage: CULINARY_IMG,
          country: 'Both',
          categoryId: catBySlug.get('food-lifestyle') ?? null,
          authorName: 'Clara Bennett',
          status: 'published',
          featured: false,
          readMinutes: 5,
          publishedAt: new Date(now - 10 * day),
          seoTitle: 'UK Tea & US Coffee Culture Compared | Cultural Bridge Global',
          seoDescription:
            'See how British afternoon tea traditions and American specialty coffee culture have merged across independent cafés in London and New York.',
        },
        {
          title: 'Walking the Cornish Headlands: A Seasonal Guide to England’s Atlantic Edge',
          slug: 'walking-cornish-headlands-atlantic-guide',
          excerpt:
            'Dramatic granite cliffs, maritime fog, and harbour villages make Cornwall one of Europe’s most rewarding off-peak coastal journeys.',
          content: `Wait until autumn arrives and Cornwall reveals its truest character. With peak summer crowds departed, the South West Coast Path opens up to salt wind, shifting Atlantic light, and sweeping headland views that feel wonderfully far from the capital.

## Planning Your Route

The stretch from St Ives toward Zennor balances rugged coastal geology with welcoming stone pubs waiting at the trail's turn. Sturdy boots and layered woollen knitwear matter far more than elaborate itineraries.

## Practical Notes for International Travellers

- Direct overnight and daytime trains from London Paddington reach Penzance comfortably without renting a car for hub towns.
- Pack waterproof outerwear even under clear morning skies; Atlantic fronts arrive swiftly across the peninsulas.
- Book coastal inns several weeks ahead during shoulder seasons, especially around October half-term and spring bank holidays.`,
          featuredImage: CORNWALL_IMG,
          country: 'UK',
          categoryId: catBySlug.get('travel-tourism') ?? null,
          authorName: 'Arthur Pendelton',
          status: 'published',
          featured: false,
          readMinutes: 6,
          publishedAt: new Date(now - 14 * day),
          seoTitle: 'Cornwall Coastal Travel Guide | Cultural Bridge Global',
          seoDescription:
            'Plan an off-peak walking trip along Cornwall’s Atlantic cliffs with route advice, rail connections, and seasonal packing tips.',
        },
        {
          title: 'Tone, Humour, and Trust: Why Transatlantic Marketing Needs Cultural Editing',
          slug: 'transatlantic-marketing-cultural-editing',
          excerpt:
            'Why copy-pasting high-converting US campaigns directly into the UK market silently erodes trust—and how to adapt messaging without diluting identity.',
          content: `Every quarter, ambitious British founders launch in North America using unchanged domestic websites, while US software brands enter London with identical ad copy and wonder why click-through rates plateau.

## Vocabulary Is Only the Surface

Replacing colour with color avoids distraction, yet deeper friction sits in persuasion style. American buyers generally respond well to confident benefit statements, crisp proof metrics, and frictionless scheduling. British buyers frequently evaluate tone first, trusting understatement, transparent caveats, and dry precision over breathless urgency.

## Four Principles Our Studio Applies

- Localise search intent before writing headlines so organic pages capture natural regional queries.
- Pair quantitative proof with grounded customer context—specific timeframes, industries, and outcomes.
- Audit visual cues, photography settings, and seasonal calendars (bank holidays differ markedly between the two countries).
- Maintain one recognisable brand backbone while letting regional copy breathe naturally.

> Cultural fluency is not cosmetic polish; it is a measurable advantage in acquisition efficiency.`,
          featuredImage: STUDIO_IMG,
          country: 'Both',
          categoryId: catBySlug.get('marketing') ?? null,
          authorName: 'David Holloway',
          status: 'published',
          featured: false,
          readMinutes: 6,
          publishedAt: new Date(now - 18 * day),
          seoTitle: 'Transatlantic Digital Marketing Strategy | Cultural Bridge Global',
          seoDescription:
            'Learn how to adapt SEO, tone of voice, and campaign positioning effectively between UK and US audiences.',
        },
        {
          title: 'UK vs USA Postgraduate Pathways: Tuition, Fellowships, and Campus Life',
          slug: 'uk-vs-usa-postgraduate-pathways',
          excerpt:
            'Comparing one-year British master’s degrees against two-year American programs across funding, research structure, and career outcomes.',
          content: `Choosing between a British university and an American graduate school shapes not only your academic calendar, but also your budget, work authorisation options, and professional network.

## Program Duration and Depth

Most taught master's degrees in the United Kingdom finish in twelve intensive months, prioritising early specialisation and an independent dissertation. Across the United States, master's tracks commonly span eighteen to twenty-four months, incorporating broader coursework, teaching assistantships, and summer internships.

## Funding and Scholarships to Review Early

- Chevening, Commonwealth, and Marshall Scholarships support cross-border graduate cohorts with living stipends.
- Fulbright commissions operate bilaterally, matching UK scholars with US institutions and American graduates with British campuses.
- Factor housing, healthcare surcharges, and visa renewal dates alongside published headline tuition before accepting an offer.`,
          featuredImage: '',
          country: 'Both',
          categoryId: catBySlug.get('education-opportunities') ?? null,
          authorName: 'Dr. Maya Patel',
          status: 'published',
          featured: false,
          readMinutes: 8,
          publishedAt: new Date(now - 21 * day),
          seoTitle: 'UK vs USA Postgraduate Guide | Cultural Bridge Global',
          seoDescription:
            'Compare UK one-year master’s programs with US graduate degrees, including scholarships, fellowships, and campus culture.',
        },
        {
          title: 'Boston to Seattle: Regional Business Etiquette for Expanding UK Founders',
          slug: 'boston-to-seattle-business-etiquette-uk-founders',
          excerpt:
            'The United States is not one monolithic market. Understanding regional expectations helps international founders build credibility faster.',
          content: `British companies expanding westward often speak of "cracking the US market" as if New York, Austin, Boston, and Seattle operate on identical customs. Treating the continent as a patchwork of distinct business cultures saves months of miscalibration.

## East Coast Pace vs West Coast Context

Boston and New York value crisp preparation, early morning responsiveness, and immediate commercial clarity. Move toward Seattle or Portland and meetings open slightly more informally, with strong emphasis on long-term technical substance, sustainability credentials, and team alignment.

## Practical Meeting Habits

- Confirm time zones explicitly (GMT/BST vs EST/EDT and PST/PDT shift on different calendar weeks each spring and autumn).
- Lead introductions with clear commercial impact rather than lengthy company chronology.
- Follow up promptly with concise written summaries and named next owners.`,
          featuredImage: '',
          country: 'USA',
          categoryId: catBySlug.get('news-insights') ?? null,
          authorName: 'David Holloway',
          status: 'published',
          featured: false,
          readMinutes: 5,
          publishedAt: new Date(now - 25 * day),
          seoTitle: 'US Regional Business Etiquette for UK Founders | Cultural Bridge Global',
          seoDescription:
            'Practical cultural notes on meetings, time zones, and expectations across major American business hubs for British entrepreneurs.',
        },
        {
          title: 'Spring Exhibitions Calendar: Museums to Visit in London and Boston',
          slug: 'spring-exhibitions-london-boston',
          excerpt:
            'An upcoming editorial overview tracking architecture retrospectives, photography archives, and transatlantic design shows.',
          content: `Spring brings a wave of museum reopenings across both London and New England. This working draft outlines the exhibition dates, ticketing notes, and companion reading lists we will publish ahead of March openings.

## London Highlights

- Major photography monographs on South Bank coastal life.
- Architectural drawings archives revisiting post-war civic libraries.

## Boston Highlights

- Maritime cartography showcases detailing historic North Atlantic trade routes.`,
          featuredImage: '',
          country: 'Both',
          categoryId: catBySlug.get('blog') ?? null,
          authorName: 'Eleanor Wright',
          status: 'draft',
          featured: false,
          readMinutes: 4,
          publishedAt: null,
          seoTitle: 'Spring Museum Exhibitions: London & Boston',
          seoDescription: 'Preview upcoming spring museum exhibitions and cultural events in London and Boston.',
        },
        {
          title: 'British Sunday Roast vs American Barbecue: A History of Shared Tables',
          slug: 'british-sunday-roast-vs-american-barbecue',
          excerpt:
            'How slow-cooked weekend traditions anchor community gatherings, hospitality, and regional pride from Yorkshire to Texas.',
          content: `Few meals carry more cultural weight than the slow weekend gathering. In Britain, the Sunday roast gathers families around Yorkshire puddings, roasted roots, and gravy before the week begins again. Across the American South and Midwest, wood-smoked barbecue turns backyard patience into civic celebration.

## Patience as Hospitality

Both traditions celebrate time invested ahead of the meal. Neither rewards rushing, and both turn modest cuts and local harvests into memorable occasions meant for long conversation around one table.`,
          featuredImage: '',
          country: 'Both',
          categoryId: catBySlug.get('culture-traditions') ?? null,
          authorName: 'Clara Bennett',
          status: 'scheduled',
          featured: false,
          readMinutes: 5,
          publishedAt: new Date(now + 5 * day),
          seoTitle: 'Sunday Roast vs American Barbecue | Cultural Bridge Global',
          seoDescription: 'A cultural look at how British Sunday roasts and American barbecue shape weekend hospitality.',
        },
      ])
      .onConflictDoNothing();
  }

  // Seed initial enquiries so admin queue has realistic context
  const existingEnquiries = await db.select({ count: sql<number>`count(*)::int` }).from(enquiries);
  if ((existingEnquiries[0]?.count ?? 0) === 0) {
    await db.insert(enquiries).values([
      {
        name: 'Oliver Grant',
        email: 'oliver.grant@thamesandco.example',
        company: 'Thames & Co. Heritage Goods',
        service: 'Transatlantic SEO & Organic Growth',
        message:
          'We are expanding our British leather goods store into New York and Chicago next quarter and would love help localising organic search pages and editorial guides.',
        status: 'new',
      },
      {
        name: 'Rachel Morales',
        email: 'rachel@hudsonlearning.example',
        company: 'Hudson Academic Partners',
        service: 'Cross-Cultural Content Strategy',
        message:
          'Looking for a quarterly editorial partnership covering UK and US postgraduate admissions guidance for international students.',
        status: 'in_review',
      },
    ]);
  }

  // Seed initial newsletter subscribers
  const existingSubs = await db.select({ count: sql<number>`count(*)::int` }).from(newsletter);
  if ((existingSubs[0]?.count ?? 0) === 0) {
    await db
      .insert(newsletter)
      .values([
        { email: 'sophie.turner@reader.example', consentStatus: 'subscribed' },
        { email: 'michael.chen@reader.example', consentStatus: 'subscribed' },
        { email: 'amelia.clark@reader.example', consentStatus: 'subscribed' },
      ])
      .onConflictDoNothing();
  }

  // Ensure default site settings key exists even if previously cleared
  const settingsCheck = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, 'default'))
    .limit(1);
  if (!settingsCheck[0]) {
    await db.insert(siteSettings).values({ key: 'default' }).onConflictDoNothing();
  }
}
