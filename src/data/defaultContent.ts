import mindfulnessBentoImg from '../assets/images/therapy_mindfulness_bento_1794428881582.jpg';
import onlineSessionImg from '../assets/images/online_session_sanctuary_1794428881461.jpg';
import {
  HOME_HOLISTIC,
  ABOUT_HOLISTIC,
  HEALTH_CONCERNS_META,
  HEALTH_CONCERN_CATEGORIES,
  THERAPY_PILLARS,
  THERAPIES_COMMITMENT,
  LINE_OF_TREATMENT,
  HealthConcernCategory,
  TherapyPillar,
} from './holisticContent';

export interface SpecializationItem {
  id: string;
  index: string;
  title: string;
  category: 'clinical' | 'emotional' | 'relationships' | 'holistic';
  subtitle: string;
  description: string;
  modalities: string;
  sessionDuration: string;
  outcomes: string[];
  featured?: boolean;
}

export interface SessionPackage {
  id: string;
  name: string;
  subtitle: string;
  duration: string;
  priceINR: string;
  format: string;
  description: string;
  includes: string[];
  recommended?: boolean;
}

export interface WellnessMatcherOption {
  id: string;
  label: string;
  feelingStatement: string;
  clinicalInsight: string;
  chitraApproach: string;
  recommendedModalities: string[];
  recommendedPackageId: string;
  suggestedAction: string;
}

export interface ClientStory {
  id: string;
  quote: string;
  beforeContext: string;
  outcomeMetric: string;
  clientName: string;
  clientRole: string;
  location: string;
  therapyType: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface PaymentSettings {
  gpayUpiId: string;
  gpayAccountName: string;
  gpayQrImage: string;
  paytmUpiId: string;
  paytmNumber: string;
  paytmQrImage: string;
  paypalEmail: string;
  paypalMeUrl: string;
  inrPerUsd: number;
  ownerNotificationEmail: string;
  fixedQrAmountINR: number;
}

export interface SectionVisibility {
  heroPlanner: boolean;
  trustBar: boolean;
  homeHolistic: boolean;
  about: boolean;
  aboutHolistic: boolean;
  modalities: boolean;
  healthConcerns: boolean;
  ourTherapies: boolean;
  lineOfTreatment: boolean;
  wellnessMatcher: boolean;
  specializations: boolean;
  consultationModes: boolean;
  process: boolean;
  packages: boolean;
  clientStories: boolean;
  faq: boolean;
  contactInquiry: boolean;
  floatingChat: boolean;
}

export interface PracticeContent {
  brandName: string;
  brandTagline: string;
  counselorName: string;
  credentialsSummary: string;
  locationAndMode: string;
  languagesSpoken: string;
  experienceYears: string;
  sessionsCompleted: string;
  clientSatisfaction: string;
  heroKicker: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroQuote: string;
  aboutHeading: string;
  aboutLead: string;
  aboutBioParagraph1: string;
  aboutBioParagraph2: string;
  qualifications: string[];
  therapeuticModalities: {
    index: string;
    name: string;
    summary: string;
  }[];
  specializations: SpecializationItem[];
  wellnessMatcher: WellnessMatcherOption[];
  sessionPackages: SessionPackage[];
  processSteps: {
    stepNumber: string;
    title: string;
    durationLabel: string;
    description: string;
  }[];
  clientStories: ClientStory[];
  faqs: FAQItem[];
  contactEmail: string;
  contactPhone: string;
  practiceAddress: string;
  consultationHours: string;
  paymentSettings: PaymentSettings;
  sectionVisibility: SectionVisibility;
  homeHolistic: typeof HOME_HOLISTIC;
  aboutHolistic: typeof ABOUT_HOLISTIC;
  healthConcernsMeta: typeof HEALTH_CONCERNS_META;
  healthConcernCategories: HealthConcernCategory[];
  therapyPillars: TherapyPillar[];
  therapiesCommitment: typeof THERAPIES_COMMITMENT;
  lineOfTreatment: typeof LINE_OF_TREATMENT;
}

export const IMAGES = {
  brandLogo: '/images/enrich_my_health_logo.png?v=2',
  chitraPortrait: '/images/chitra_kadu_profile.jpg',
  mindfulnessBento: mindfulnessBentoImg,
  onlineSession: onlineSessionImg,
};

export const DEFAULT_PRACTICE_CONTENT: PracticeContent = {
  brandName: 'Enrich My Health',
  brandTagline: 'Online Consultation & Well-Being',
  counselorName: 'Ms. Chitra Chandrabhan Kadu',
  credentialsSummary: 'M.Phil. in Psychology · M.Sc. Psychotherapy & Counselling · Holistic Mental Wellness',
  locationAndMode: 'Online Video, Audio & Chat Consultations · Bengaluru, India',
  languagesSpoken: 'English · Hindi · Marathi',
  experienceYears: '10+ Years',
  sessionsCompleted: '2,400+ Sessions',
  clientSatisfaction: '98.4% Client Continuity',
  heroKicker: 'Enrich My Health · Confidential Online Counselling & Psychotherapy',
  heroHeadline: 'A quiet, grounding sanctuary for your mind and emotional well-being.',
  heroSubheadline:
    'Guided 1-on-1 by Ms. Chitra Kadu, Counseling & Health Psychologist. Connect privately via Video, Audio, or Live Chat for evidence-based Cognitive Behavioral Therapy (CBT), Acceptance & Commitment Therapy (ACT), and holistic mind-body restoration.',
  heroQuote:
    'Healing begins when you are met with unhurried presence, clinical clarity, and compassionate understanding—whether through a face-to-face video session, a comforting voice call, or a private chat.',
  aboutHeading: 'Bridging Clinical Psychology with Holistic Mind-Body Restoration',
  aboutLead:
    'At Enrich My Health, Ms. Chitra Chandrabhan Kadu leads every consultation as a dedicated Counseling and Health Psychologist who believes lasting emotional resilience arises when evidence-based psychological science meets mindful daily living.',
  aboutBioParagraph1:
    'With an M.Phil. in Psychology and a Master of Science in Psychotherapy and Counselling, alongside clinical research experience at NIMHANS Bengaluru, Ms. Chitra Kadu brings deep clinical rigor to every 1-on-1 consultation. Her practice combines compassionate warmth with structured, outcome-oriented therapeutic standards.',
  aboutBioParagraph2:
    'Recognizing that emotional distress often echoes through sleep, energy, and physical tension, she also holds specialized certifications in Yoga and Naturopathy. Whether you are navigating acute anxiety, career burnout, relationship transitions, or seeking deeper self-understanding, each session is tailored uniquely to your pace and comfort.',
  qualifications: [
    'M.Phil. in General & Counseling Psychology',
    'M.Sc. in Psychotherapy and Counselling',
    'Clinical & Research Experience linked to NIMHANS, Bengaluru',
    'Diploma & Certifications in Yoga, Naturopathy & Integrative Wellness',
    'Certified Practitioner in CBT, ACT & Motivational Interviewing',
  ],
  therapeuticModalities: [
    {
      index: '01.',
      name: 'Cognitive Behavioral Therapy (CBT)',
      summary:
        'Identify and gently reframe recurring cycles of overthinking, self-criticism, and anxious anticipation into grounded, constructive thought patterns.',
    },
    {
      index: '02.',
      name: 'Acceptance & Commitment Therapy (ACT)',
      summary:
        'Build psychological flexibility by learning to hold difficult emotions with compassion while taking meaningful action aligned with your core personal values.',
    },
    {
      index: '03.',
      name: 'Motivational & Behavioral Interventions',
      summary:
        'Overcome emotional inertia, procrastination, and life-transition paralysis through structured, achievable behavioral shifts and compassionate accountability.',
    },
    {
      index: '04.',
      name: 'Holistic Mind-Body & Yogic Mindfulness',
      summary:
        'Regulate nervous system hyper-arousal using breathwork, somatic grounding, sleep hygiene, and restorative naturopathic lifestyle practices.',
    },
  ],
  specializations: [
    {
      id: 'anxiety-stress',
      index: '01. Clinical Focus',
      title: 'Anxiety, Overthinking & Chronic Stress',
      category: 'clinical',
      subtitle: 'CBT · Nervous System Regulation · Breathwork',
      description:
        'For individuals experiencing persistent worry, racing thoughts, panic episodes, or physical exhaustion from high-pressure environments. Together we untangle root triggers and build practical calm.',
      modalities: 'Cognitive Behavioral Therapy (CBT) · Somatic Grounding',
      sessionDuration: '50 min · Video / Audio / Chat',
      outcomes: [
        'Reduce daily rumination and racing nighttime thoughts within 4–6 sessions',
        'Master personalized grounding and breath regulation techniques for acute anxiety',
        'Establish sustainable boundaries around work and emotional workload',
      ],
      featured: true,
    },
    {
      id: 'emotional-depression',
      index: '02. Emotional Healing',
      title: 'Low Mood, Emotional Numbness & Burnout Recovery',
      category: 'emotional',
      subtitle: 'ACT · Behavioral Activation · Compassion Therapy',
      description:
        'When life feels heavy, disconnected, or depleted of meaning, therapy provides a non-judgmental space to process unspoken grief, lift emotional fog, and gradually restore vitality.',
      modalities: 'Acceptance & Commitment Therapy (ACT) · Behavioral Activation',
      sessionDuration: '50 min · Video / Audio / Chat',
      outcomes: [
        'Rebuild daily rhythm, energy, and restorative sleep habits gently',
        'Transform harsh inner self-talk into constructive self-compassion',
        'Reconnect with personal meaning, creativity, and emotional presence',
      ],
      featured: false,
    },
    {
      id: 'relationships-family',
      index: '03. Interpersonal Harmony',
      title: 'Relationship Counselling & Attachment Healing',
      category: 'relationships',
      subtitle: 'Communication Frameworks · Boundary Setting · Conflict Resolution',
      description:
        'Navigate recurring relationship misunderstandings, attachment insecurities, family expectations, or heartbreak with clarity, empathy, and healthy emotional boundaries.',
      modalities: 'Interpersonal Therapy · Emotionally Focused Frameworks',
      sessionDuration: '60 min · Individual or Couple',
      outcomes: [
        'Communicate unmet needs clearly without escalating into defensiveness',
        'Heal anxious or avoidant attachment patterns in close partnerships',
        'Navigate marriage, family transitions, or separation with emotional steadiness',
      ],
      featured: false,
    },
    {
      id: 'life-transitions',
      index: '04. Growth & Clarity',
      title: 'Career Transitions, Identity & Adjustment Issues',
      category: 'emotional',
      subtitle: 'Motivational Interviewing · Values Alignment · Confidence',
      description:
        'Moving cities, shifting careers, academic pressure, or entering a new life stage can unsettle your sense of self. Gain structured psychological support to move forward with confidence.',
      modalities: 'Motivational Interviewing · Solution-Focused Counselling',
      sessionDuration: '50 min · Video / Audio / Chat',
      outcomes: [
        'Overcome imposter syndrome, decision paralysis, and fear of failure',
        'Align career and life choices with your authentic psychological strengths',
        'Develop resilient coping strategies for high-stakes transitions',
      ],
      featured: false,
    },
    {
      id: 'holistic-psychosomatic',
      index: '05. Integrative Sanctuary',
      title: 'Holistic Mind-Body Wellness & Psychosomatic Care',
      category: 'holistic',
      subtitle: 'Psychotherapy · Therapeutic Yoga · Naturopathic Lifestyle',
      description:
        'A signature integrative program combining psychological counselling with yogic mindfulness, pranic regulation, and lifestyle architecture for whole-person well-being.',
      modalities: 'Integrative Health Psychology · Mindful Lifestyle Design',
      sessionDuration: '60 min · Integrative Session',
      outcomes: [
        'Address stress-linked insomnia, tension headaches, and digestive fatigue',
        'Integrate a realistic 15-minute daily mindfulness and movement ritual',
        'Harmonize mental clarity with physical energy and emotional equilibrium',
      ],
      featured: true,
    },
  ],
  wellnessMatcher: [
    {
      id: 'overwhelmed',
      label: 'Anxious & Overwhelmed',
      feelingStatement: '"My mind rarely switches off. I feel constantly on edge, overthinking decisions, or exhausted even after resting."',
      clinicalInsight:
        'Chronic overthinking and nervous system hyper-vigilance often stem from unexamined cognitive loops paired with somatic stress accumulation.',
      chitraApproach:
        'Ms. Chitra Kadu combines structured Cognitive Behavioral Therapy (CBT) to gently interrupt catastrophic thought loops with practical yogic breath regulation to calm your physiological stress response.',
      recommendedModalities: ['Cognitive Restructuring (CBT)', 'Nervous System Down-Regulation', 'Boundary Architecture'],
      recommendedPackageId: 'individual-session',
      suggestedAction: 'Schedule an Anxiety & Stress Relief Session',
    },
    {
      id: 'stuck-low',
      label: 'Emotionally Drained or Stuck',
      feelingStatement: '"I feel unmotivated, emotionally heavy, or disconnected from the things and people that used to bring me joy."',
      clinicalInsight:
        'Emotional depletion and burnout occur when prolonged internal pressure outpaces emotional recovery and values-aligned living.',
      chitraApproach:
        'Using Acceptance & Commitment Therapy (ACT) and gentle Behavioral Activation, Ms. Chitra Kadu helps you process underlying emotional fatigue without guilt and rebuild sustainable daily fulfillment.',
      recommendedModalities: ['Acceptance & Commitment Therapy (ACT)', 'Values Clarification', 'Compassionate Pacing'],
      recommendedPackageId: 'individual-session',
      suggestedAction: 'Schedule an Emotional Restoration Session',
    },
    {
      id: 'relationship-strain',
      label: 'Relationship or Family Strain',
      feelingStatement: '"I am struggling with recurring misunderstandings, unspoken resentment, or difficulty setting healthy boundaries with loved ones."',
      clinicalInsight:
        'Interpersonal distress frequently reflects deeper attachment needs, communication blind spots, and guilt around self-prioritization.',
      chitraApproach:
        'Through empathetic, non-partisan interpersonal counselling, Ms. Chitra Kadu equips you with clear communication frameworks and emotional steadiness to nurture healthier connections.',
      recommendedModalities: ['Interpersonal Counselling', 'Attachment & Boundary Work', 'Emotional Regulation'],
      recommendedPackageId: 'holistic-package',
      suggestedAction: 'Book a Relationship & Clarity Consultation',
    },
    {
      id: 'holistic-growth',
      label: 'Seeking Mind-Body Balance',
      feelingStatement: '"I want a holistic approach that addresses my mental peace, sleep quality, mindfulness habits, and personal growth together."',
      clinicalInsight:
        'Psychological resilience flourishes fastest when cognitive insight is supported by restorative sleep, mindful awareness, and balanced daily rhythms.',
      chitraApproach:
        'Drawing on her dual training in Clinical Psychotherapy and Yoga & Naturopathy, Ms. Chitra Kadu crafts a personalized mind-body roadmap uniting talk therapy with restorative lifestyle practices.',
      recommendedModalities: ['Integrative Health Psychology', 'Yogic Mindfulness & Pranayama', 'Holistic Habit Design'],
      recommendedPackageId: 'holistic-package',
      suggestedAction: 'Explore Integrative Mind-Body Therapy',
    },
  ],
  sessionPackages: [
    {
      id: 'discovery-session',
      name: 'Initial Consultation & Assessment',
      subtitle: 'First-Time Clients · 30 Minutes',
      duration: '30 min',
      priceINR: '₹900',
      format: 'Video · Audio · Live Chat',
      description:
        'A warm, confidential introductory session with Ms. Chitra Kadu to share what you are going through, understand her therapeutic approach, and co-create a comfortable roadmap.',
      includes: [
        '1-on-1 confidential session via Video, Audio, or Chat',
        'Initial psychological & holistic wellness assessment',
        'Personalized therapy roadmap & modality recommendation',
      ],
      recommended: false,
    },
    {
      id: 'individual-session',
      name: '1-on-1 Psychotherapy & Counselling',
      subtitle: 'Standard Clinical Session · 50 Minutes',
      duration: '50 min',
      priceINR: '₹1,600',
      format: 'Video · Audio · Live Chat',
      description:
        'Comprehensive individual therapy session integrating CBT, ACT, and compassionate inquiry to work deeply through anxiety, stress, emotional blocks, or life transitions.',
      includes: [
        '50-minute dedicated 1-on-1 session (Video, Audio, or Chat)',
        'Evidence-based CBT / ACT exercises & reflection worksheets',
        'Post-session mindfulness & grounding practice notes',
      ],
      recommended: true,
    },
    {
      id: 'holistic-package',
      name: 'Holistic Mind-Body Transformation Plan',
      subtitle: '4-Session Continuity Bundle · 4 × 55 Minutes',
      duration: '4 × 55 min',
      priceINR: '₹5,800',
      format: 'Video / Audio + Ongoing Chat Support',
      description:
        'Designed for sustained emotional and lifestyle transformation. Combines weekly psychotherapy with customized yogic breathwork, sleep restoration, and between-session chat check-ins.',
      includes: [
        'Four 55-minute 1-on-1 psychotherapy & integrative sessions',
        'Customized daily mindfulness, breathwork & lifestyle protocol',
        'Priority slot scheduling & between-session chat guidance',
      ],
      recommended: false,
    },
  ],
  processSteps: [
    {
      stepNumber: '01.',
      title: 'Choose Video, Audio, or Chat & Pick a Slot',
      durationLabel: 'Takes 2 minutes',
      description:
        'Select whether you prefer a face-to-face Video Call, a comforting Voice Call, or a private Live Text Chat session, and pick a convenient morning or evening slot.',
    },
    {
      stepNumber: '02.',
      title: 'Connect Privately 1-on-1 with Ms. Chitra Kadu',
      durationLabel: '100% Confidential',
      description:
        'Join your secure, encrypted consultation on Enrich My Health from a quiet space at home—no waiting rooms, commute stress, or clinical awkwardness.',
    },
    {
      stepNumber: '03.',
      title: 'Integrate Practical Tools & Enrich Your Health',
      durationLabel: 'Ongoing Mind-Body Support',
      description:
        'Walk away from each conversation with clear cognitive perspectives, gentle reflection exercises, and restorative mindfulness practices tailored to your daily life.',
    },
  ],
  clientStories: [
    {
      id: 'story-1',
      quote:
        'Before starting sessions with Ms. Chitra Kadu on Enrich My Health, my work anxiety and nighttime overthinking were affecting my health and sleep. Her calm presence and practical CBT + breathwork tools helped me regain peace without feeling overwhelmed.',
      beforeContext: 'Severe workplace burnout & panic episodes',
      outcomeMetric: 'Restored 7.5 hrs restful sleep & calm daily focus in 6 weeks',
      clientName: 'Ananya R.',
      clientRole: 'Senior Product Designer',
      location: 'Bengaluru (Video Session)',
      therapyType: 'Anxiety & Holistic CBT',
    },
    {
      id: 'story-2',
      quote:
        'What sets Ms. Chitra apart is how deeply she listens without rushing to generic advice. Starting with chat and audio sessions before moving to video made me feel completely comfortable opening up about my life transition.',
      beforeContext: 'Relationship transition & emotional exhaustion',
      outcomeMetric: 'Completed 8 weekly online sessions with lasting emotional resilience',
      clientName: 'Siddharth M.',
      clientRole: 'Engineering Lead',
      location: 'Mumbai (Chat & Video)',
      therapyType: 'Individual Psychotherapy (ACT)',
    },
    {
      id: 'story-3',
      quote:
        'I was hesitant about online counselling at first, but from the very first 10 minutes with Chitra ma’am, I felt completely safe and understood. Her blend of psychology and mindful living truly changed how I handle family and career pressure.',
      beforeContext: 'Chronic stress & interpersonal boundary struggles',
      outcomeMetric: 'Sustained emotional balance across 3 months of guided practice',
      clientName: 'Meera K.',
      clientRole: 'Postgraduate Researcher',
      location: 'Pune (Audio & Video)',
      therapyType: 'Integrative Mind-Body Counselling',
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'Can I choose between Video, Audio, or Live Chat for my consultation?',
      answer:
        'Yes! On Enrich My Health, you can select your preferred consultation medium when booking—Video Call, Voice-Only Audio Call, or Live Text Chat. You can also start with Chat or Audio if you feel shy on camera and switch to Video whenever you feel ready.',
    },
    {
      id: 'faq-2',
      question: 'Are my conversations and chat messages completely confidential?',
      answer:
        'Yes, strictly. Every video, audio, and chat consultation with Ms. Chitra Kadu adheres to professional psychological ethics and strict privacy standards. Nothing shared during your session is ever disclosed or recorded.',
    },
    {
      id: 'faq-3',
      question: 'How is Ms. Chitra Kadu’s approach different from standard talk therapy?',
      answer:
        'Alongside her M.Phil. in Psychology and M.Sc. in Psychotherapy & Counselling, Ms. Chitra Kadu holds specialized training in Yoga and Naturopathy. She seamlessly blends evidence-based therapies (like CBT and ACT) with practical nervous-system regulation, mindfulness, and holistic lifestyle care.',
    },
    {
      id: 'faq-4',
      question: 'Which languages can I speak or chat in during the consultation?',
      answer:
        'Ms. Chitra Kadu conducts video, audio, and chat sessions fluently in English, Hindi, and Marathi, so you can express your thoughts and emotions in whichever language feels most natural to you.',
    },
    {
      id: 'faq-5',
      question: 'How many sessions will I need to start feeling better?',
      answer:
        'While many clients feel lighter and clearer after their very first conversation, meaningful cognitive and emotional shifts typically unfold over 4 to 8 regular sessions. During your initial consultation, Ms. Chitra will discuss a pace that fits your goals.',
    },
  ],
  contactEmail: 'enrichmyhealth@gmail.com',
  contactPhone: '+91 9482146334',
  practiceAddress: 'Enrich My Health · Online Practice & HSR Layout Sanctuary, Bengaluru',
  consultationHours: 'Mon – Sun · 09:30 AM to 07:30 PM IST',
  paymentSettings: {
    gpayUpiId: '9482146334@ptaxis',
    gpayAccountName: 'Chitra Chandrabhanji Kadu',
    gpayQrImage: '/assets/aistudio/WhatsApp_Image_2026-12-20_at_2.13.53_PM_b950e1c6.jpeg',
    paytmUpiId: '9482146334@ptaxis',
    paytmNumber: '9482146334',
    paytmQrImage: '/assets/aistudio/WhatsApp_Image_2026-12-20_at_2.13.53_PM_b950e1c6.jpeg',
    paypalEmail: '',
    paypalMeUrl: '',
    inrPerUsd: 84,
    ownerNotificationEmail: 'enrichmyhealth@gmail.com',
    fixedQrAmountINR: 1,
  },
  sectionVisibility: {
    heroPlanner: true,
    trustBar: true,
    homeHolistic: true,
    about: true,
    aboutHolistic: true,
    modalities: true,
    healthConcerns: true,
    ourTherapies: true,
    lineOfTreatment: true,
    wellnessMatcher: true,
    specializations: true,
    consultationModes: true,
    process: true,
    packages: true,
    clientStories: true,
    faq: true,
    contactInquiry: true,
    floatingChat: true,
  },
  homeHolistic: HOME_HOLISTIC,
  aboutHolistic: ABOUT_HOLISTIC,
  healthConcernsMeta: HEALTH_CONCERNS_META,
  healthConcernCategories: HEALTH_CONCERN_CATEGORIES,
  therapyPillars: THERAPY_PILLARS,
  therapiesCommitment: THERAPIES_COMMITMENT,
  lineOfTreatment: LINE_OF_TREATMENT,
};

const STORAGE_KEY = 'enrich_my_health_content_v5';

export function mergeWithDefaultContent(parsed: Partial<PracticeContent> | null | undefined): PracticeContent {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_PRACTICE_CONTENT;
  return {
    ...DEFAULT_PRACTICE_CONTENT,
    ...parsed,
    paymentSettings: {
      ...DEFAULT_PRACTICE_CONTENT.paymentSettings,
      ...(parsed.paymentSettings || {}),
    },
    sectionVisibility: {
      ...DEFAULT_PRACTICE_CONTENT.sectionVisibility,
      ...(parsed.sectionVisibility || {}),
    },
    homeHolistic: {
      ...DEFAULT_PRACTICE_CONTENT.homeHolistic,
      ...(parsed.homeHolistic || {}),
    },
    aboutHolistic: {
      ...DEFAULT_PRACTICE_CONTENT.aboutHolistic,
      ...(parsed.aboutHolistic || {}),
    },
    healthConcernsMeta: {
      ...DEFAULT_PRACTICE_CONTENT.healthConcernsMeta,
      ...(parsed.healthConcernsMeta || {}),
    },
    healthConcernCategories:
      Array.isArray(parsed.healthConcernCategories) && parsed.healthConcernCategories.length > 0
        ? parsed.healthConcernCategories
        : DEFAULT_PRACTICE_CONTENT.healthConcernCategories,
    therapyPillars:
      Array.isArray(parsed.therapyPillars) && parsed.therapyPillars.length > 0
        ? parsed.therapyPillars
        : DEFAULT_PRACTICE_CONTENT.therapyPillars,
    therapiesCommitment: {
      ...DEFAULT_PRACTICE_CONTENT.therapiesCommitment,
      ...(parsed.therapiesCommitment || {}),
    },
    lineOfTreatment: {
      ...DEFAULT_PRACTICE_CONTENT.lineOfTreatment,
      ...(parsed.lineOfTreatment || {}),
    },
  };
}

export function loadPracticeContent(): PracticeContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PRACTICE_CONTENT;
    const parsed = JSON.parse(raw);
    return mergeWithDefaultContent(parsed);
  } catch {
    return DEFAULT_PRACTICE_CONTENT;
  }
}

export function savePracticeContent(content: PracticeContent): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
  } catch {
    // ignore storage quota errors
  }
}

export function resetPracticeContent(): PracticeContent {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_PRACTICE_CONTENT;
}
