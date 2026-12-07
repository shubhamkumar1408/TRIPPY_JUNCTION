import { HERO_IMAGE, STATE_OVERVIEWS } from './travelData';
import { StateSlug, TravelPackage } from '../types';

export type DestinationPageKey =
  | 'all'
  | 'himachal'
  | 'manali'
  | 'spiti'
  | 'bir'
  | 'uttarakhand'
  | 'rishikesh'
  | 'corbett'
  | 'auli'
  | 'rajasthan'
  | 'jaipur'
  | 'jaisalmer'
  | 'ranthambore';

export interface BatchDeparture {
  dateRange: string;
  route: string;
  seatsLeft: number;
  pricePerPerson: number;
  monthTag: 'Dec' | 'Jan' | 'Feb' | 'Mar' | 'Apr - Jun';
}

export interface DestinationPageProfile {
  key: DestinationPageKey;
  shortLabel: string;
  breadcrumbCategory: string;
  breadcrumbName: string;
  pageTitle: string;
  subHeadline: string;
  introParagraphs: string[];
  expandedDetails: string[];
  stateFilter: StateSlug | 'All';
  packageTagKeyword?: string;
  defaultPackageId?: string;
  avatarImage: string;
  galleryImages: [string, string, string, string];
  bestMonths: string;
  pickupBase: string;
  altitudeOrClimate: string;
  upcomingBatches: BatchDeparture[];
}

export function getDestinationKeyForPackage(pkg: TravelPackage): DestinationPageKey {
  switch (pkg.id) {
    case 'pkg-uk-rishikesh-mussoorie':
      return 'rishikesh';
    case 'pkg-uk-nainital-corbett':
      return 'corbett';
    case 'pkg-uk-auli-chopta':
      return 'auli';
    case 'pkg-rj-jaipur-udaipur':
      return 'jaipur';
    case 'pkg-rj-jodhpur-jaisalmer':
      return 'jaisalmer';
    case 'pkg-rj-ranthambore-jaipur':
      return 'ranthambore';
    case 'pkg-hp-shimla-manali':
      return 'manali';
    case 'pkg-hp-dharamshala-bir':
      return 'bir';
    case 'pkg-hp-spiti-circuit':
      return 'spiti';
    default:
      if (pkg.state === 'Uttarakhand') return 'uttarakhand';
      if (pkg.state === 'Rajasthan') return 'rajasthan';
      return 'himachal';
  }
}

export const DESTINATION_PROFILES: Record<DestinationPageKey, DestinationPageProfile> = {
  all: {
    key: 'all',
    shortLabel: 'All',
    breadcrumbCategory: 'Backpacking & Group Trips',
    breadcrumbName: 'All India',
    pageTitle: 'Backpacking & Group Trips Across India',
    subHeadline: 'Uttarakhand, Himachal & Rajasthan Fixed Departures from Noida NCR',
    introParagraphs: [
      'Looking for unhurried domestic journeys with reliable stays, verified hill drivers, and transparent INR pricing? Explore our complete calendar of Uttarakhand, Rajasthan, and Himachal departures.',
      'From snow-lined valleys in Manali and Spiti to Ganga riverbanks in Rishikesh and golden dunes in Jaisalmer, every departure starts comfortably from Noida Sector 76 or Delhi NCR.',
    ],
    expandedDetails: [
      'Every group batch is capped at 12–16 travellers with an experienced trip captain and backup support from our Sector 76 Noida office (near Hanuman Mandir).',
      'Prefer private family dates? Switch any route into our Custom Itinerary Planner with one click or call +91 94227 99162.',
    ],
    stateFilter: 'All',
    avatarImage: HERO_IMAGE,
    galleryImages: [
      STATE_OVERVIEWS['Himachal Pradesh'].image,
      STATE_OVERVIEWS.Uttarakhand.image,
      STATE_OVERVIEWS.Rajasthan.image,
      HERO_IMAGE,
    ],
    bestMonths: 'Year-Round Seasonal Departures',
    pickupBase: 'Noida Sector 76 / Delhi NCR',
    altitudeOrClimate: 'Alpine Valleys, River Gorges & Desert',
    upcomingBatches: [
      { dateRange: '19 Dec – 24 Dec', route: 'Shimla, Manali & Atal Tunnel', seatsLeft: 5, pricePerPerson: 16900, monthTag: 'Dec' },
      { dateRange: '26 Dec – 30 Dec', route: 'Rishikesh & Mussoorie Ridge', seatsLeft: 4, pricePerPerson: 14800, monthTag: 'Dec' },
      { dateRange: '10 Jan – 15 Jan', route: 'Jaipur & Udaipur Heritage', seatsLeft: 7, pricePerPerson: 21500, monthTag: 'Jan' },
      { dateRange: '14 Feb – 18 Feb', route: 'Jodhpur & Jaisalmer Dunes', seatsLeft: 6, pricePerPerson: 18900, monthTag: 'Feb' },
    ],
  },
  himachal: {
    key: 'himachal',
    shortLabel: 'Himachal',
    breadcrumbCategory: 'Backpacking Trips',
    breadcrumbName: 'Himachal Pradesh',
    pageTitle: 'Backpacking Trips In Himachal Pradesh',
    subHeadline: 'Himachal Group Tours & Fixed Departures',
    introParagraphs: [
      'Is there a mountain escape closer to perfection? Himachal Pradesh blends towering deodar forests, snow-filled passes, apple orchards, and slow riverside cafés just an overnight journey from Delhi NCR.',
      'Whether you seek the adventure trails of Manali, Solang, and Atal Tunnel, peaceful monastery walks in McLeodganj and Dharamkot, or high-altitude expeditions into Spiti Valley, every Himachal itinerary balances scenic drives with unhurried local time.',
    ],
    expandedDetails: [
      'All Himachal departures include mountain-certified drivers, sanitized stays in Old Manali, Shimla, or Bir, breakfast and warm evening meals, and 24x7 trip desk assistance on +91 94227 99162.',
      'Available as Friday evening AC Volvo departures from Delhi/Noida or private door-to-door Innova Crysta circuits directly from Noida Sector 76.',
    ],
    stateFilter: 'Himachal Pradesh',
    avatarImage: STATE_OVERVIEWS['Himachal Pradesh'].image,
    galleryImages: [
      STATE_OVERVIEWS['Himachal Pradesh'].image,
      HERO_IMAGE,
      STATE_OVERVIEWS['Himachal Pradesh'].image,
      HERO_IMAGE,
    ],
    bestMonths: 'Dec – Feb (Snow) · Mar – Jun (Pleasant)',
    pickupBase: 'Noida Sector 76 / Majnu Ka Tila Volvo / Chandigarh',
    altitudeOrClimate: '1,800m to 4,550m · Crisp Alpine Air',
    upcomingBatches: [
      { dateRange: '20 Dec – 25 Dec', route: 'Shimla, Manali & Solang Snow', seatsLeft: 4, pricePerPerson: 16900, monthTag: 'Dec' },
      { dateRange: '27 Dec – 31 Dec', route: 'Dharamshala & Bir Billing NYE', seatsLeft: 3, pricePerPerson: 15900, monthTag: 'Dec' },
      { dateRange: '16 Jan – 21 Jan', route: 'Manali, Atal Tunnel & Sissu', seatsLeft: 8, pricePerPerson: 16900, monthTag: 'Jan' },
      { dateRange: '07 Feb – 14 Feb', route: 'Winter Spiti SUV Expedition', seatsLeft: 5, pricePerPerson: 26800, monthTag: 'Feb' },
      { dateRange: '14 Mar – 18 Mar', route: 'Bir Paragliding & McLeodganj', seatsLeft: 9, pricePerPerson: 15900, monthTag: 'Mar' },
    ],
  },
  manali: {
    key: 'manali',
    shortLabel: 'Manali',
    breadcrumbCategory: 'Himachal Circuits',
    breadcrumbName: 'Shimla & Manali',
    pageTitle: 'Shimla, Manali & Solang Valley Escapes',
    subHeadline: 'Cedar Ridges, Atal Tunnel Snowfields & Old Manali Cafés',
    introParagraphs: [
      'Experience Himachal’s most iconic twin-valley circuit: heritage pine walks on Shimla’s Ridge and Kufri followed by Beas riverbank orchards, Hadimba cedar forests, and snowy Atal Tunnel drives into Lahaul Valley.',
      'Designed for couples, families, and friend groups with direct Noida Sector 76 Innova pickup or evening AC Volvo departures.',
    ],
    expandedDetails: [
      'Includes verified chalet stays away from noisy highway traffic in Old Manali and Shimla, Atal Tunnel permit handling, and Sissu waterfall excursion.',
      'Call +91 94227 99162 or open our Custom Planner to extend nights in Kasol, Jibhi, or Tirthan Valley.',
    ],
    stateFilter: 'Himachal Pradesh',
    packageTagKeyword: 'Shimla',
    defaultPackageId: 'pkg-hp-shimla-manali',
    avatarImage: STATE_OVERVIEWS['Himachal Pradesh'].image,
    galleryImages: [
      STATE_OVERVIEWS['Himachal Pradesh'].image,
      HERO_IMAGE,
      STATE_OVERVIEWS['Himachal Pradesh'].image,
      HERO_IMAGE,
    ],
    bestMonths: 'All Year (Snow Dec – Feb · Pleasant Mar – Jun)',
    pickupBase: 'Noida Sector 76 / Delhi Volvo / Chandigarh',
    altitudeOrClimate: '1,950m to 3,100m · Pine Valleys & Snow Passes',
    upcomingBatches: [
      { dateRange: '19 Dec – 24 Dec', route: 'Shimla, Manali & Atal Tunnel', seatsLeft: 4, pricePerPerson: 16900, monthTag: 'Dec' },
      { dateRange: '16 Jan – 21 Jan', route: 'Winter Solang & Sissu Snow', seatsLeft: 7, pricePerPerson: 16900, monthTag: 'Jan' },
      { dateRange: '13 Mar – 18 Mar', route: 'Spring Apple Orchards & Ridge', seatsLeft: 9, pricePerPerson: 16900, monthTag: 'Mar' },
    ],
  },
  spiti: {
    key: 'spiti',
    shortLabel: 'Spiti',
    breadcrumbCategory: 'Road Trips & Expeditions',
    breadcrumbName: 'Spiti Valley',
    pageTitle: 'Spiti Valley High-Altitude Expeditions',
    subHeadline: 'Kinnaur, Tabo, Kaza & Chandratal 4x4 Circuits',
    introParagraphs: [
      'Tucked between Tibet and Lahaul at over 12,500 feet, Spiti Valley offers dramatic cold-desert cliffs, thousand-year-old mud monasteries, and star-filled night skies.',
      'Our curated Spiti circuits follow a gradual acclimatization ascent via Shimla, Sangla, and Kalpa before crossing into Tabo, Dhankar, Key Monastery, Hikkim, and Chandratal Moon Lake.',
    ],
    expandedDetails: [
      'Every Spiti vehicle carries portable oxygen cylinders, basic AMS first-aid, and is driven by high-altitude Kinnaur–Spiti veterans.',
      'Heated homestays in Kaza and Tabo ensure warm comfort even during crisp spring and autumn nights.',
    ],
    stateFilter: 'Himachal Pradesh',
    packageTagKeyword: 'Spiti',
    defaultPackageId: 'pkg-hp-spiti-circuit',
    avatarImage: HERO_IMAGE,
    galleryImages: [
      HERO_IMAGE,
      STATE_OVERVIEWS['Himachal Pradesh'].image,
      HERO_IMAGE,
      STATE_OVERVIEWS['Himachal Pradesh'].image,
    ],
    bestMonths: 'May – Oct (Full Circuit) · Feb – Mar (Winter Spiti)',
    pickupBase: 'Noida Sector 76 / Shimla / Chandigarh',
    altitudeOrClimate: '3,200m to 4,551m · Cold Mountain Desert',
    upcomingBatches: [
      { dateRange: '18 Jan – 25 Jan', route: 'White Spiti Winter 4x4 Loop', seatsLeft: 4, pricePerPerson: 26800, monthTag: 'Jan' },
      { dateRange: '14 Feb – 21 Feb', route: 'Frozen Spiti & Kalpa Trail', seatsLeft: 6, pricePerPerson: 26800, monthTag: 'Feb' },
      { dateRange: '22 May – 29 May', route: 'Complete Shimla–Spiti–Manali', seatsLeft: 7, pricePerPerson: 26800, monthTag: 'Apr - Jun' },
    ],
  },
  bir: {
    key: 'bir',
    shortLabel: 'Bir Billing',
    breadcrumbCategory: 'Himachal Circuits',
    breadcrumbName: 'Bir Billing & Dharamshala',
    pageTitle: 'Bir Billing Paragliding & Dharamshala Retreats',
    subHeadline: 'Dhauladhar Monasteries, Tea Gardens & Tandem Flights',
    introParagraphs: [
      'Soar above Kangra Valley from Asia’s top paragliding launch pad at Billing, explore Tibetan monasteries in McLeodganj, and unwind in Dharamkot and Bir’s cozy cafés.',
      'Perfect for solo travellers, young groups, and couples seeking scenic mountain calm without heavy crowds.',
    ],
    expandedDetails: [
      'Certified tandem pilots with GoPro footage available as an instant add-on in our Custom Itinerary Planner.',
    ],
    stateFilter: 'Himachal Pradesh',
    packageTagKeyword: 'Bir',
    defaultPackageId: 'pkg-hp-dharamshala-bir',
    avatarImage: STATE_OVERVIEWS['Himachal Pradesh'].image,
    galleryImages: [
      STATE_OVERVIEWS['Himachal Pradesh'].image,
      HERO_IMAGE,
      STATE_OVERVIEWS['Himachal Pradesh'].image,
      HERO_IMAGE,
    ],
    bestMonths: 'Mar – Jun · Oct – Dec',
    pickupBase: 'Noida Sector 76 / Delhi Volvo / Pathankot',
    altitudeOrClimate: '1,450m to 2,400m · Kangra Valley Breezes',
    upcomingBatches: [
      { dateRange: '26 Dec – 30 Dec', route: 'McLeodganj & Bir Billing', seatsLeft: 4, pricePerPerson: 15900, monthTag: 'Dec' },
      { dateRange: '15 Feb – 19 Feb', route: 'Dharamkot & Paragliding', seatsLeft: 8, pricePerPerson: 15900, monthTag: 'Feb' },
      { dateRange: '21 Mar – 25 Mar', route: 'Spring Kangra & Bir Retreat', seatsLeft: 10, pricePerPerson: 15900, monthTag: 'Mar' },
    ],
  },
  uttarakhand: {
    key: 'uttarakhand',
    shortLabel: 'Uttarakhand',
    breadcrumbCategory: 'Backpacking Trips',
    breadcrumbName: 'Uttarakhand',
    pageTitle: 'Backpacking & Hill Trips In Uttarakhand',
    subHeadline: 'Garhwal Peaks, Ganga Rafting & Kumaon Lakes',
    introParagraphs: [
      'Just 5 to 7 hours from Noida Sector 76, Uttarakhand pairs emerald Ganga river valleys with pine-scented colonial ridges, alpine meadows, and India’s oldest wildlife reserve.',
      'Choose between Rishikesh rafting and Landour bakery walks, Auli ski slopes and Tungnath summit trails, or serene boating across Nainital and Sattal alongside Jim Corbett safaris.',
    ],
    expandedDetails: [
      'Ideal for long weekends and 5–6 day family escapes without exhausting travel hours—direct morning Innova Crysta pickup from Noida Sector 76.',
      'Includes verified Ganga-view stays, confirmed Corbett safari permits, and local Garhwali/Kumaoni meal stops.',
    ],
    stateFilter: 'Uttarakhand',
    avatarImage: STATE_OVERVIEWS.Uttarakhand.image,
    galleryImages: [
      STATE_OVERVIEWS.Uttarakhand.image,
      HERO_IMAGE,
      STATE_OVERVIEWS.Uttarakhand.image,
      HERO_IMAGE,
    ],
    bestMonths: 'Feb – Jun & Sep – Dec',
    pickupBase: 'Noida Sector 76 (5.5 hrs expressway access)',
    altitudeOrClimate: '370m to 3,680m · River Gorges & Alpine Meadows',
    upcomingBatches: [
      { dateRange: '21 Dec – 25 Dec', route: 'Rishikesh & Mussoorie Ridge', seatsLeft: 5, pricePerPerson: 14800, monthTag: 'Dec' },
      { dateRange: '26 Dec – 31 Dec', route: 'Auli Snow & Chopta Tungnath', seatsLeft: 3, pricePerPerson: 19200, monthTag: 'Dec' },
      { dateRange: '11 Jan – 15 Jan', route: 'Corbett Safari & Nainital Lakes', seatsLeft: 6, pricePerPerson: 16400, monthTag: 'Jan' },
      { dateRange: '21 Feb – 26 Feb', route: 'Auli Meadows & Joshimath', seatsLeft: 8, pricePerPerson: 19200, monthTag: 'Feb' },
    ],
  },
  rishikesh: {
    key: 'rishikesh',
    shortLabel: 'Rishikesh',
    breadcrumbCategory: 'Uttarakhand Circuits',
    breadcrumbName: 'Rishikesh & Mussoorie',
    pageTitle: 'Rishikesh, Landour & Mussoorie Escapes',
    subHeadline: 'Ganga Rapids, Evening Aarti & Cedar Ridge Cafés',
    introParagraphs: [
      'Combine high-energy 16 km Shivpuri white-water rafting and cliff jumping in Rishikesh with slow colonial pine trails through Landour and Mussoorie.',
      'Designed specifically for stress-free departures from Noida Sector 76, this classic twin-hill circuit balances adventure, spirituality, and mountain relaxation.',
    ],
    expandedDetails: [
      'Includes Tapovan riverside stays, Parmarth Niketan evening Ganga Aarti, and guided walks past Char Dukaan and Lal Tibba.',
    ],
    stateFilter: 'Uttarakhand',
    packageTagKeyword: 'Rishikesh',
    defaultPackageId: 'pkg-uk-rishikesh-mussoorie',
    avatarImage: STATE_OVERVIEWS.Uttarakhand.image,
    galleryImages: [
      STATE_OVERVIEWS.Uttarakhand.image,
      HERO_IMAGE,
      STATE_OVERVIEWS.Uttarakhand.image,
      HERO_IMAGE,
    ],
    bestMonths: 'Feb – Jun · Sep – Dec',
    pickupBase: 'Noida Sector 76 (5 hrs via Meerut–Haridwar Expressway)',
    altitudeOrClimate: '372m to 2,275m · Riverside & Ridge Climate',
    upcomingBatches: [
      { dateRange: '20 Dec – 24 Dec', route: 'Rishikesh Rafting & Mussoorie', seatsLeft: 6, pricePerPerson: 14800, monthTag: 'Dec' },
      { dateRange: '17 Jan – 21 Jan', route: 'Tapovan & Landour Retreat', seatsLeft: 8, pricePerPerson: 14800, monthTag: 'Jan' },
      { dateRange: '14 Mar – 18 Mar', route: 'Spring Ganga & Ridge Escape', seatsLeft: 10, pricePerPerson: 14800, monthTag: 'Mar' },
    ],
  },
  corbett: {
    key: 'corbett',
    shortLabel: 'Corbett',
    breadcrumbCategory: 'Uttarakhand Wildlife & Lakes',
    breadcrumbName: 'Jim Corbett & Nainital',
    pageTitle: 'Jim Corbett Safaris & Kumaon Lakes',
    subHeadline: 'Open-Gypsy Tiger Tracking & Nainital Valley Boating',
    introParagraphs: [
      'Spot Bengal tigers, wild elephants, and Himalayan birdlife inside Bijrani and Jhirna forest zones before ascending to the emerald lakes of Nainital, Bhimtal, and Sattal.',
      'One of our highest-rated family itineraries from Noida Sector 76 with verified forest permits already arranged.',
    ],
    expandedDetails: [
      'Includes early-morning 4x4 open gypsy safari, Sal canopy lodge stay, Naini Lake boating, and Kainchi Dham morning visit.',
    ],
    stateFilter: 'Uttarakhand',
    packageTagKeyword: 'Corbett',
    defaultPackageId: 'pkg-uk-nainital-corbett',
    avatarImage: HERO_IMAGE,
    galleryImages: [
      HERO_IMAGE,
      STATE_OVERVIEWS.Uttarakhand.image,
      HERO_IMAGE,
      STATE_OVERVIEWS.Uttarakhand.image,
    ],
    bestMonths: 'Nov – Jun',
    pickupBase: 'Noida Sector 76 (5.5 hrs via Moradabad–Ramnagar)',
    altitudeOrClimate: 'Sal Forests & 2,084m Kumaon Hills',
    upcomingBatches: [
      { dateRange: '19 Dec – 23 Dec', route: 'Corbett Safari & Nainital', seatsLeft: 5, pricePerPerson: 16400, monthTag: 'Dec' },
      { dateRange: '24 Jan – 28 Jan', route: 'Kumaon Lakes Long Weekend', seatsLeft: 6, pricePerPerson: 16400, monthTag: 'Jan' },
      { dateRange: '14 Mar – 18 Mar', route: 'Spring Bijrani & Sattal', seatsLeft: 8, pricePerPerson: 16400, monthTag: 'Mar' },
    ],
  },
  auli: {
    key: 'auli',
    shortLabel: 'Auli & Chopta',
    breadcrumbCategory: 'Uttarakhand Alpine Trails',
    breadcrumbName: 'Auli & Chopta',
    pageTitle: 'Auli Snow Slopes & Chopta Tungnath Trail',
    subHeadline: 'Devprayag Sangam, Auli Gondola & Chandrashila Summit',
    introParagraphs: [
      'Witness the sacred Bhagirathi–Alaknanda confluence at Devprayag on your way to Auli’s ski meadows facing Nanda Devi, followed by Chopta’s rhododendron forests and the Tungnath summit.',
      'Ideal for winter snow seekers and spring trekkers travelling directly from Noida Sector 76.',
    ],
    expandedDetails: [
      'Includes mountain-certified SUV drivers, heated Joshimath lodges, alpine Chopta cottages, and a local Tungnath trek guide.',
    ],
    stateFilter: 'Uttarakhand',
    packageTagKeyword: 'Auli',
    defaultPackageId: 'pkg-uk-auli-chopta',
    avatarImage: HERO_IMAGE,
    galleryImages: [
      HERO_IMAGE,
      STATE_OVERVIEWS.Uttarakhand.image,
      HERO_IMAGE,
      STATE_OVERVIEWS.Uttarakhand.image,
    ],
    bestMonths: 'Dec – Jun · Sep – Nov',
    pickupBase: 'Noida Sector 76 / Haridwar / Rishikesh',
    altitudeOrClimate: '2,600m to 3,680m · Alpine Bugyals & Snow Peaks',
    upcomingBatches: [
      { dateRange: '26 Dec – 31 Dec', route: 'Auli Snow & Chopta NYE', seatsLeft: 3, pricePerPerson: 19200, monthTag: 'Dec' },
      { dateRange: '18 Jan – 23 Jan', route: 'Winter Ski Meadows & Tungnath', seatsLeft: 6, pricePerPerson: 19200, monthTag: 'Jan' },
      { dateRange: '21 Feb – 26 Feb', route: 'Gorson Bugyal & Chandrashila', seatsLeft: 8, pricePerPerson: 19200, monthTag: 'Feb' },
    ],
  },
  rajasthan: {
    key: 'rajasthan',
    shortLabel: 'Rajasthan',
    breadcrumbCategory: 'Heritage & Desert Trips',
    breadcrumbName: 'Rajasthan',
    pageTitle: 'Heritage & Desert Trips In Rajasthan',
    subHeadline: 'Royal Havelis, Lake Palaces & Thar Sand Dunes',
    introParagraphs: [
      'Step into centuries-old sandstone citadels, tranquil lake palaces, and golden desert horizons across Jaipur, Udaipur, Jodhpur, Pushkar, Jaisalmer, and Ranthambore.',
      'Connected directly from Noida via the Delhi–Mumbai Expressway, our Rajasthan trips combine authentic heritage haveli stays with licensed guides and private chauffeured comfort.',
    ],
    expandedDetails: [
      'Skip crowded tourist detours—our routes prioritize sunrise fort entries, quiet Lake Pichola sunset cruises, and secluded Sam desert camps with authentic Manganiyar folk evenings.',
      'Flexible 4 to 6 day circuits perfect for families, couples, and photography groups.',
    ],
    stateFilter: 'Rajasthan',
    avatarImage: STATE_OVERVIEWS.Rajasthan.image,
    galleryImages: [
      STATE_OVERVIEWS.Rajasthan.image,
      STATE_OVERVIEWS.Rajasthan.image,
      HERO_IMAGE,
      STATE_OVERVIEWS.Rajasthan.image,
    ],
    bestMonths: 'Oct – Mar (Peak Heritage & Desert Season)',
    pickupBase: 'Noida Sector 76 / Jaipur / Udaipur / Jodhpur',
    altitudeOrClimate: 'Desert Plains & Aravalli Hills · Warm Days, Crisp Evenings',
    upcomingBatches: [
      { dateRange: '20 Dec – 25 Dec', route: 'Jaipur, Pushkar & Udaipur Royal', seatsLeft: 4, pricePerPerson: 21500, monthTag: 'Dec' },
      { dateRange: '27 Dec – 31 Dec', route: 'Jodhpur & Jaisalmer Desert NYE', seatsLeft: 2, pricePerPerson: 18900, monthTag: 'Dec' },
      { dateRange: '15 Jan – 18 Jan', route: 'Ranthambore Tiger & Jaipur', seatsLeft: 6, pricePerPerson: 15600, monthTag: 'Jan' },
      { dateRange: '08 Feb – 13 Feb', route: 'Jaipur–Udaipur Valentine Trail', seatsLeft: 7, pricePerPerson: 21500, monthTag: 'Feb' },
    ],
  },
  jaipur: {
    key: 'jaipur',
    shortLabel: 'Jaipur & Udaipur',
    breadcrumbCategory: 'Rajasthan Circuits',
    breadcrumbName: 'Jaipur & Udaipur',
    pageTitle: 'Jaipur, Pushkar & Udaipur Royal Heritage Trail',
    subHeadline: 'Pink City Courtyards, Pushkar Ghats & Lake Pichola Palaces',
    introParagraphs: [
      'Journey along Rajasthan’s classic royal arc—from Jaipur’s sunrise ramparts at Amber Fort and Pink City bazaars to sacred Pushkar Sarovar and Udaipur’s shimmering marble lake palaces.',
      'Crafted with handpicked 4-star heritage havelis and private Innova travel via the Delhi–Mumbai Expressway from Noida.',
    ],
    expandedDetails: [
      'Includes licensed local heritage guides in Jaipur & Udaipur, sunset boat cruise on Lake Pichola, and Bagore Ki Haveli folk performance.',
    ],
    stateFilter: 'Rajasthan',
    packageTagKeyword: 'Udaipur',
    defaultPackageId: 'pkg-rj-jaipur-udaipur',
    avatarImage: STATE_OVERVIEWS.Rajasthan.image,
    galleryImages: [
      STATE_OVERVIEWS.Rajasthan.image,
      STATE_OVERVIEWS.Rajasthan.image,
      HERO_IMAGE,
      STATE_OVERVIEWS.Rajasthan.image,
    ],
    bestMonths: 'Oct – Mar',
    pickupBase: 'Noida Sector 76 / Jaipur / Udaipur',
    altitudeOrClimate: 'Aravalli Hills & Lake Basins · Pleasant Winter Sun',
    upcomingBatches: [
      { dateRange: '20 Dec – 25 Dec', route: 'Jaipur, Pushkar & Udaipur Royal', seatsLeft: 4, pricePerPerson: 21500, monthTag: 'Dec' },
      { dateRange: '10 Jan – 15 Jan', route: 'Royal Haveli & Lakes Trail', seatsLeft: 6, pricePerPerson: 21500, monthTag: 'Jan' },
      { dateRange: '08 Feb – 13 Feb', route: 'Udaipur Lakefront Escape', seatsLeft: 7, pricePerPerson: 21500, monthTag: 'Feb' },
    ],
  },
  jaisalmer: {
    key: 'jaisalmer',
    shortLabel: 'Jaisalmer',
    breadcrumbCategory: 'Rajasthan Circuits',
    breadcrumbName: 'Jaisalmer & Jodhpur',
    pageTitle: 'Jaisalmer Thar Dunes & Jodhpur Blue City',
    subHeadline: 'Golden Fort Havelis, Camel Safaris & Starlit Desert Camps',
    introParagraphs: [
      'Discover western Rajasthan’s dramatic shift from Jodhpur’s indigo-painted alleys and towering Mehrangarh Fort to Jaisalmer’s living golden citadel and rolling Thar dunes.',
      'Evenings unfold around desert bonfires with folk music, traditional Marwari cuisine, and crisp winter stargazing.',
    ],
    expandedDetails: [
      'Includes Swiss luxury tent stays in Sam Dunes, Gadisar Lake sunrise visit, Kuldhara ruins, and Patwon Ki Haveli tour.',
    ],
    stateFilter: 'Rajasthan',
    packageTagKeyword: 'Jaisalmer',
    defaultPackageId: 'pkg-rj-jodhpur-jaisalmer',
    avatarImage: STATE_OVERVIEWS.Rajasthan.image,
    galleryImages: [
      STATE_OVERVIEWS.Rajasthan.image,
      STATE_OVERVIEWS.Rajasthan.image,
      HERO_IMAGE,
      STATE_OVERVIEWS.Rajasthan.image,
    ],
    bestMonths: 'Oct – Feb',
    pickupBase: 'Jodhpur / Jaisalmer Railhead or Airport',
    altitudeOrClimate: 'Thar Desert · Sunny Days & Cool Nights',
    upcomingBatches: [
      { dateRange: '24 Dec – 28 Dec', route: 'Blue City & Sam Dunes Camp', seatsLeft: 3, pricePerPerson: 18900, monthTag: 'Dec' },
      { dateRange: '23 Jan – 27 Jan', route: 'Republic Day Desert Circuit', seatsLeft: 7, pricePerPerson: 18900, monthTag: 'Jan' },
      { dateRange: '20 Feb – 24 Feb', route: 'Jodhpur–Jaisalmer Heritage', seatsLeft: 9, pricePerPerson: 18900, monthTag: 'Feb' },
    ],
  },
  ranthambore: {
    key: 'ranthambore',
    shortLabel: 'Ranthambore',
    breadcrumbCategory: 'Rajasthan Wildlife',
    breadcrumbName: 'Ranthambore & Jaipur',
    pageTitle: 'Ranthambore Tiger Reserve & Jaipur Breaks',
    subHeadline: 'Expressway Wildlife Safaris & Pink City Heritage Stopover',
    introParagraphs: [
      'Reach Ranthambore in under 5 hours from Noida Sector 76 via the Delhi–Mumbai Expressway for twin jungle safaris around Padam Talao and UNESCO Ranthambore Fort, paired with a night in Jaipur.',
      'Built for effortless 4-day family and photography breaks with safari permits arranged in advance.',
    ],
    expandedDetails: [
      'Includes 2 confirmed jungle drives, full-board jungle resort stay, and private AC return cab with Jaipur Amber Fort morning tour.',
    ],
    stateFilter: 'Rajasthan',
    packageTagKeyword: 'Ranthambore',
    defaultPackageId: 'pkg-rj-ranthambore-jaipur',
    avatarImage: STATE_OVERVIEWS.Rajasthan.image,
    galleryImages: [
      STATE_OVERVIEWS.Rajasthan.image,
      HERO_IMAGE,
      STATE_OVERVIEWS.Rajasthan.image,
      HERO_IMAGE,
    ],
    bestMonths: 'Oct – Jun',
    pickupBase: 'Noida Sector 76 (4.5 hrs via Delhi–Mumbai Expressway)',
    altitudeOrClimate: 'Dry Deciduous Tiger Reserve & Aravalli Forts',
    upcomingBatches: [
      { dateRange: '19 Dec – 22 Dec', route: 'Ranthambore Safari & Jaipur', seatsLeft: 4, pricePerPerson: 15600, monthTag: 'Dec' },
      { dateRange: '15 Jan – 18 Jan', route: 'Core Zone Safari Weekend', seatsLeft: 6, pricePerPerson: 15600, monthTag: 'Jan' },
      { dateRange: '27 Feb – 02 Mar', route: 'Tiger Reserve & Amber Break', seatsLeft: 7, pricePerPerson: 15600, monthTag: 'Feb' },
    ],
  },
};

export const DESTINATION_SWITCHER_ORDER: DestinationPageKey[] = [
  'all',
  'himachal',
  'manali',
  'spiti',
  'bir',
  'uttarakhand',
  'rishikesh',
  'corbett',
  'auli',
  'rajasthan',
  'jaipur',
  'jaisalmer',
  'ranthambore',
];
