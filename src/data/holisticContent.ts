export interface ReflectiveQuestion {
  index: string;
  question: string;
}

export interface WellnessDimension {
  index: string;
  title: string;
  description: string;
}

export interface PracticeArea {
  index: string;
  title: string;
  description: string;
}

export interface TeamExpert {
  name: string;
  role: string;
  initials: string;
  isLead?: boolean;
}

export interface HealthConcernCategory {
  id: string;
  shortLabel: string;
  index: string;
  title: string;
  description: string;
  items: string[];
  disclaimer?: string;
}

export interface TherapySubgroup {
  label: string;
  title: string;
  description?: string;
  items: string[];
}

export interface TherapyPillar {
  id: string;
  shortLabel: string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  closingPhilosophy?: string;
  subgroups?: TherapySubgroup[];
  simpleItems?: string[];
  simpleItemsHeading?: string;
  simpleItemsFooter?: string;
}

export interface TreatmentDimension {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  highlightsTitle?: string;
  highlights: { label?: string; text: string }[];
  footerNote?: string;
}

export interface TreatmentStep {
  step: string;
  title: string;
  description: string;
  items?: string[];
  domainItems?: { label: string; text: string }[];
  note?: string;
}

export const HOME_HOLISTIC = {
  taglines: [
    'We Care for the Whole Person – Body, Mind and Spirit.',
    'A Healthier Body. A Peaceful Mind. A Happier Life.',
    'Integrating Yoga, Naturopathy, Psychology and Spiritual Wellness.',
  ],
  questionsHeading: 'Do You Want to Know?',
  questionsSubheading:
    'How we can discover the secrets of complete health and holistic well-being.',
  reflectiveQuestions: [
    { index: '01', question: 'What does it really mean to be completely healthy?' },
    { index: '02', question: 'How are your mind, body and emotions interconnected?' },
    {
      index: '03',
      question:
        'What is psychosomatic health, and how can emotional well-being influence physical health?',
    },
    { index: '04', question: 'Can you achieve a healthier, happier and more peaceful life?' },
    {
      index: '05',
      question: 'Why are you experiencing physical discomfort, stress, anxiety or emotional challenges?',
    },
    {
      index: '06',
      question: 'Do you want to develop a positive mindset and improve your quality of life?',
    },
    {
      index: '07',
      question: 'Would you like to understand yourself better and build healthier relationships?',
    },
    {
      index: '08',
      question: 'Do you want to experience happiness within yourself and spread happiness to others?',
    },
  ] as ReflectiveQuestion[],
  journeyHeading: 'Then Your Journey Towards Holistic Health Begins Here',
  journeyParagraph1:
    'At Enrich My Health, we believe that true well-being goes beyond the absence of illness. It involves nurturing your physical, mental, emotional, financial, social and spiritual well-being.',
  journeyParagraph2:
    'Through an integrated approach combining psychological guidance, counselling and holistic wellness practices, we support individuals in developing self-awareness, emotional resilience, healthier lifestyles and sustainable well-being.',
  impactStat: '2,000+ People Guided',
  impactDescription:
    'More than 2,000 individuals have received guidance from Enrich My Health in their journey towards better health, happiness and well-being.',
  closingMotto: 'Your Health. Your Happiness. Your Journey.',
  closingSubline: 'Take the first step towards a healthier and more fulfilling life.',
};

export const ABOUT_HOLISTIC = {
  heading: 'Welcome to Enrich My Health',
  subheading: 'Your Journey Towards Complete Health, Happiness and Holistic Well-being Begins Here',
  tagline: 'A Healthier Body. A Peaceful Mind. A Happier Life.',
  introParagraphs: [
    'Enrich My Health is an integrated holistic health and wellness centre dedicated to nurturing the complete well-being of individuals. We believe that health is much more than the absence of disease—it is about achieving harmony between the body, mind, emotions, relationships and inner self.',
    'In today’s fast-paced world, increasing stress, demanding lifestyles, unhealthy habits and emotional challenges can affect our overall quality of life. Maintaining good health requires understanding the underlying factors that influence our well-being, not merely addressing physical symptoms.',
    'By bringing together complementary approaches—Yoga Therapy, Naturopathy, Psychological Counselling and Psychotherapy, and Mindfulness & Spiritual Well-being Practices—we offer personalised guidance tailored to each individual’s needs.',
  ],
  whoQuote:
    '“Health is a state of complete physical, mental and social well-being and not merely the absence of disease or infirmity.”',
  whoSource: 'World Health Organization (WHO)',
  whoNote:
    'This understanding encourages us to look beyond physical fitness and recognise the interconnected dimensions of human well-being.',
  dimensions: [
    {
      index: '01',
      title: 'Physical Well-being',
      description: 'Maintaining a healthy body through nutrition, exercise, yoga and appropriate healthcare.',
    },
    {
      index: '02',
      title: 'Psychological & Emotional Well-being',
      description:
        'Developing mental resilience, emotional balance, self-awareness and healthy coping strategies.',
    },
    {
      index: '03',
      title: 'Social Well-being',
      description:
        'Building meaningful relationships, healthy communication and supportive social connections.',
    },
    {
      index: '04',
      title: 'Environmental Well-being',
      description: 'Creating healthy, safe and positive surroundings in everyday living.',
    },
    {
      index: '05',
      title: 'Intellectual & Occupational Well-being',
      description:
        'Encouraging continuous learning, personal growth and a healthy work-life balance.',
    },
    {
      index: '06',
      title: 'Spiritual Well-being',
      description: 'Discovering inner peace, purpose, values and a deeper understanding of oneself.',
    },
  ] as WellnessDimension[],
  keyPracticeAreas: [
    {
      index: '01',
      title: 'Psychological Counselling & Psychotherapy',
      description:
        'Supporting individuals in understanding emotional difficulties, managing stress, improving relationships and developing psychological resilience.',
    },
    {
      index: '02',
      title: 'Yoga Therapy',
      description: 'Supporting physical fitness, flexibility, relaxation and mind-body awareness.',
    },
    {
      index: '03',
      title: 'Naturopathy',
      description: 'Encouraging healthy lifestyle practices and natural approaches to wellness.',
    },
    {
      index: '04',
      title: 'Mindfulness & Spiritual Practices',
      description:
        'Encouraging self-awareness, inner peace, positive thinking and a meaningful approach to life.',
    },
  ] as PracticeArea[],
  visionTitle: 'Enriching Lives, Creating a Healthier World',
  visionText:
    'We envision a world where every individual has access to the knowledge, guidance and support needed to lead a healthier, happier and more meaningful life.',
  missionObjectives: [
    {
      title: 'Integrated Health Solutions',
      description:
        'To create a common platform offering guidance and support for physical, psychological, social and spiritual well-being.',
    },
    {
      title: 'Health Awareness & Education',
      description:
        'To spread awareness and knowledge about holistic health and empower individuals to make informed health and lifestyle choices.',
    },
    {
      title: 'Enhancing Quality of Life',
      description:
        'To support individuals in achieving better health, happiness, emotional resilience and overall well-being.',
    },
    {
      title: 'Community Support',
      description:
        'To extend knowledge-based and appropriate financial support to old-age homes and contribute towards improving the quality of life of elderly individuals.',
    },
  ],
  whyChoose: [
    'An integrated approach to physical and psychological well-being.',
    'Multiple complementary wellness disciplines under one platform.',
    'Individual-focused guidance and personalised wellness support.',
    'Emphasis on preventive health, self-awareness and healthy lifestyle practices.',
    'A compassionate, supportive and welcoming environment.',
    'A commitment to continuous learning, health awareness and community well-being.',
  ],
  teamIntro:
    'Our multidisciplinary team brings together professionals from different wellness backgrounds, including Yoga Therapy, Naturopathy, Psychology and Spiritual Well-being.',
  team: [
    {
      name: 'Dr. Chitra Kadu',
      role: 'Founder · Psychology & Counselling',
      initials: 'CK',
      isLead: true,
    },
    {
      name: 'Dr. Naresh Charmode',
      role: 'Holistic Wellness Expert',
      initials: 'NC',
    },
    {
      name: 'Dr. Mukul Guru',
      role: 'Holistic Wellness Expert',
      initials: 'MG',
    },
    {
      name: 'Mrs. Neeraja Thakare',
      role: 'Wellness Practitioner',
      initials: 'NT',
    },
    {
      name: 'Mrs. Chhaya Raut',
      role: 'Wellness Practitioner',
      initials: 'CR',
    },
  ] as TeamExpert[],
  closingLine: 'Your Health Matters. Your Happiness Matters. You Matter.',
};

export const HEALTH_CONCERN_CATEGORIES: HealthConcernCategory[] = [
  {
    id: 'physical',
    shortLabel: 'Physical Health',
    index: '01',
    title: 'Physical Health Concerns',
    description:
      'We provide holistic wellness guidance and appropriate complementary therapies to support individuals experiencing various physical health and lifestyle-related concerns.',
    items: [
      'Body Pain – Headaches, Back Pain and Joint Pain',
      'Allergies and Allergy-related Concerns',
      'Arthritis and Joint Stiffness',
      'Asthma and Breathing Difficulties',
      'Anaemia and Nutritional Deficiencies',
      'Abdominal and Digestive Disorders',
      'Acidity, Indigestion and Constipation',
      'Diarrhoea and Other Digestive Concerns',
      'Diabetes and Lifestyle Management',
      'High Blood Pressure (Hypertension)',
      'High Cholesterol',
      'Obesity and Weight Management',
      'Fatigue and Low Energy Levels',
      'Cough and Respiratory Discomfort',
      'Eye, Ear, Nose and Throat Concerns',
      'Hair and Scalp Problems – Hair Fall and Dandruff',
      'Skin Concerns – Acne, Pimples, Dry Skin and Itching',
      'Hormonal Imbalances',
      'Thyroid-related Concerns',
      'Menstrual and Women’s Health Concerns',
      'PCOD / PCOS',
      'Migraine and Recurrent Headaches',
      'Piles and Anal Fissures',
      'Urinary Health Concerns',
      'Varicose Veins',
      'Ulcers and Related Digestive Concerns',
      'Nausea and Vomiting',
      'General Lifestyle and Wellness Concerns',
    ],
    disclaimer:
      'Our services focus on wellness support, healthy lifestyle practices and appropriate complementary therapies. Medical conditions require assessment and treatment by qualified medical practitioners. Our therapies are not substitutes for prescribed medical treatment.',
  },
  {
    id: 'psychological',
    shortLabel: 'Psychological & Emotional',
    index: '02',
    title: 'Psychological and Emotional Well-being',
    description:
      'Your mental and emotional health plays an important role in your overall quality of life. Our psychological counselling and psychotherapy services help individuals understand their thoughts, emotions and behaviours and develop healthier ways of managing life’s challenges.',
    items: [
      'Anxiety and Excessive Worry',
      'Depression and Low Mood',
      'Stress Management',
      'Fear, Phobias and Insecurity',
      'Lack of Confidence',
      'Low Self-Esteem and Self-Worth',
      'Emotional Disturbances',
      'Anger Management',
      'Guilt and Forgiveness',
      'Grief, Loss and Bereavement',
      'Loneliness and Social Isolation',
      'Insomnia and Sleep-related Difficulties',
      'Eating-related Concerns',
      'Perfectionism',
      'Decision-making Difficulties',
      'Personal Growth and Self-Development',
      'Emotional Resilience',
      'Personality-related Difficulties (subject to clinical assessment and appropriate care)',
    ],
  },
  {
    id: 'child-student',
    shortLabel: 'Child & Student',
    index: '03',
    title: 'Child, Adolescent and Student Concerns',
    description:
      'Growing up brings several emotional, behavioural, academic and social challenges. We provide age-appropriate guidance and support to children, adolescents, students and their families.',
    items: [
      'Childhood Behavioural Concerns',
      'Adolescent-related Challenges',
      'Hyperactivity and Attention-related Difficulties',
      'Examination Stress and Fear',
      'Academic Pressure and Performance Anxiety',
      'Career Guidance and Career Confusion',
      'Lack of Motivation',
      'Fear of Failure',
      'Confidence-building',
      'Peer Pressure and Social Adjustment',
      'Emotional and Behavioural Difficulties',
      'Study Habits and Personal Development',
    ],
  },
  {
    id: 'relationship',
    shortLabel: 'Relationship & Family',
    index: '04',
    title: 'Relationship, Family and Social Well-being',
    description:
      'Healthy relationships are an important part of a happy and fulfilling life. We help individuals and families understand interpersonal challenges, improve communication and develop healthier relationship patterns.',
    items: [
      'Marital and Relationship Difficulties',
      'Family and Interpersonal Conflicts',
      'Communication Difficulties',
      'Divorce and Separation',
      'Infidelity and Trust-related Issues',
      'Jealousy and Insecurity',
      'Parenting Challenges',
      'Family Disputes',
      'Workplace Stress and Interpersonal Conflicts',
      'Social Adjustment Difficulties',
      'Loneliness and Relationship Challenges',
      'Conflict Resolution',
      'Emotional Understanding and Forgiveness',
    ],
  },
  {
    id: 'spiritual',
    shortLabel: 'Spiritual & Growth',
    index: '05',
    title: 'Spiritual Well-being and Personal Growth',
    description:
      'Spiritual well-being is about understanding oneself, discovering meaning and purpose, and developing inner peace and harmony.',
    items: [
      'Spiritual Conflicts and Confusion',
      'Lack of Inner Peace',
      'Self-Awareness and Self-Discovery',
      'Finding Meaning and Purpose in Life',
      'Mindfulness and Meditation',
      'Positive Thinking and Self-Reflection',
      'Emotional Balance',
      'Personal Transformation',
      'Developing Gratitude and Compassion',
      'Inner Growth and Self-Acceptance',
    ],
  },
];

export const HEALTH_CONCERNS_META = {
  intro:
    'At Enrich My Health, our team of wellness professionals works with individuals and families across different age groups, addressing a wide range of physical, psychological, behavioural, relationship and spiritual concerns in a comfortable, compassionate and supportive environment.',
  rememberLine: 'Remember: Seeking help is not a weakness. It is the first step towards positive change.',
  approachItems: [
    'Psychological Counselling & Psychotherapy',
    'Yoga Therapy & Yogic Practices',
    'Naturopathy & Lifestyle Guidance',
    'Mindfulness & Meditation',
    'Relaxation & Stress Management',
    'Spiritual & Self-Inquiry Practices',
  ],
  safetyNoticeTitle: 'Important: Conditions Requiring Specialised Medical Care',
  safetyNoticeLead:
    'For your safety and well-being, certain conditions require immediate medical attention or specialised treatment. Enrich My Health does not provide emergency medical or psychiatric services and does not undertake the treatment of:',
  safetyNoticeItems: [
    'Suicidal crises or immediate risk of self-harm.',
    'Accidental injuries and emergency trauma cases.',
    'Brain injuries and conditions requiring specialised neurological care.',
  ],
  safetyNoticeFooter:
    'Individuals experiencing these concerns should seek immediate assistance from an appropriate hospital, emergency service or qualified specialist. We encourage clients to continue their prescribed medical or psychiatric treatment and seek appropriate professional referrals whenever necessary.',
};

export const THERAPY_PILLARS: TherapyPillar[] = [
  {
    id: 'problem-awareness',
    shortLabel: 'Problem Awareness',
    index: '01',
    title: 'Problem Awareness Session',
    tagline: 'Understanding Your Problem Is the First Step Towards Finding a Solution.',
    description:
      'Awareness is an important starting point for positive change. Understanding the nature of a concern, its possible contributing factors and its impact on everyday life helps individuals make informed decisions about their health.',
    simpleItemsHeading: 'Our Problem Awareness Sessions aim to help individuals:',
    simpleItems: [
      'Understand their physical and psychological concerns.',
      'Identify possible contributing factors and lifestyle patterns.',
      'Develop awareness of thoughts, emotions and behaviours.',
      'Understand the relationship between mind and body.',
      'Explore appropriate therapeutic and wellness approaches.',
      'Make informed decisions towards improving their quality of life.',
    ],
    closingPhilosophy:
      'Our philosophy: Awareness creates understanding, and understanding opens the door to positive change.',
  },
  {
    id: 'yoga-therapy',
    shortLabel: 'Yoga Therapy',
    index: '02',
    title: 'Yoga Therapy',
    tagline: 'Harmonising the Body, Mind and Breath',
    description:
      'Yoga is an integrated practice that combines physical postures, breathing techniques, relaxation and meditation. Our yoga sessions focus on improving flexibility, body awareness, relaxation and overall well-being.',
    subgroups: [
      {
        label: 'A',
        title: 'Yogasanas (Yoga Postures)',
        description: 'Different forms of yoga practices adapted to individual needs and abilities.',
        items: ['Hatha Yoga', 'Power Yoga', 'Therapeutic Yoga'],
      },
      {
        label: 'B',
        title: 'Pranayama (Breathing Techniques)',
        description: 'Breathing practices that encourage breath awareness, relaxation and mindful breathing.',
        items: [
          'Different Pranayama Techniques',
          'Breathing Awareness Exercises',
          'Guided Breathing Practices',
          'Relaxation Breathing',
        ],
      },
      {
        label: 'C',
        title: 'Yogic Kriyas (Cleansing Practices)',
        description: 'Traditional yogic cleansing practices performed under appropriate expert supervision.',
        items: [
          'Trataka',
          'Jala Neti',
          'Sutra Neti',
          'Vamana Dhauti',
          'Vastra Dhauti',
          'Nauli',
          'Laghu Shankha Prakshalana',
          'Poorna Shankha Prakshalana',
        ],
      },
      {
        label: 'D',
        title: 'Scientific Omkar Chanting',
        description:
          'Guided Om chanting and sound-based relaxation practices to encourage calmness, concentration and inner awareness.',
        items: ['Guided Om Chanting', 'Sound-Based Relaxation'],
      },
      {
        label: 'E',
        title: 'Meditation',
        description:
          'Meditation practices designed to support mindfulness, relaxation, self-awareness and emotional balance.',
        items: ['Mindfulness Meditation', 'Relaxation & Emotional Balance Practices'],
      },
    ],
  },
  {
    id: 'naturopathy',
    shortLabel: 'Naturopathy',
    index: '03',
    title: 'Naturopathy and Natural Wellness Therapies',
    tagline: 'Encouraging Healthy Living Through Natural Approaches',
    description:
      'Naturopathy focuses on lifestyle, nutrition and selected natural wellness practices. Our services encourage healthier habits and support overall well-being.',
    subgroups: [
      {
        label: 'A',
        title: 'Diet Therapy',
        description: 'Personalised dietary guidance based on individual requirements, health goals and lifestyle.',
        items: [
          'Therapeutic Diet Guidance',
          'Healthy Lifestyle Diet',
          'Weight Management Diet',
          'Nutritional Guidance',
          'Energy and Nutrition-focused Diet Plans',
        ],
      },
      {
        label: 'B',
        title: 'Hydrotherapy (Water Therapy)',
        description: 'Uses water at different temperatures and applications as part of selected wellness practices.',
        items: [
          'Steam Bath',
          'Sauna Bath',
          'Local Steam Bath',
          'Kidney Pack',
          'Spinal Spray Bath',
          'Hip Bath',
          'Mineral Salt Arm and Foot Bath',
          'Circular Jet Hydrotherapy',
          'Hot and Cold Compress',
          'Facial Steam',
          'GH Pack',
          'Heart Pack',
          'Enema',
          'Medicated Enema',
          'Prostate Pack',
          'Liver Pack',
          'Thermal Pack',
          'Ear Cleaning',
          'Eye Cleaning',
          'Oil Enema',
          'Sun Bath',
        ],
      },
      {
        label: 'C',
        title: 'Mud Therapy',
        description: 'Traditional mud applications used in naturopathic wellness practices.',
        items: ['Therapeutic Mud Packs', 'Full Body Mud Pack', 'Localised Mud Applications'],
      },
      {
        label: 'D',
        title: 'Acupressure and Acupuncture',
        description:
          'Traditional complementary practices involving pressure-point stimulation and, in acupuncture, the use of fine needles by appropriately qualified practitioners.',
        items: ['Acupressure (Pressure-Point Stimulation)', 'Acupuncture (Qualified Practitioners)'],
      },
      {
        label: 'E',
        title: 'Massage Therapy',
        description: 'Massage and body-care approaches intended to promote relaxation and physical comfort.',
        items: [
          'Swedish Massage',
          'Medicated Oil Massage',
          'Deep Tissue Massage',
          'Powder Vibro Massage',
          'Salt Scrub Massage',
          'Fruit Scrub Massage',
          'Vegetable and Honey Scrub Massage',
          'Fruit and Honey Scrub Massage',
          'Full Body Acupressure Massage',
          'Partial Body Massage',
          'Ghee Massage',
          'Prenatal Massage',
          'Postnatal Massage',
          'Infant and Children’s Massage',
        ],
      },
      {
        label: 'F',
        title: 'Fasting and Liquid Therapy',
        description:
          'Guided dietary and fasting approaches, where appropriate, based on individual health requirements and professional assessment.',
        items: ['Guided Dietary & Fasting Approaches'],
      },
      {
        label: 'G',
        title: 'Other Complementary Wellness Practices',
        items: [
          'Magnetic Therapy',
          'Colour Therapy',
          'Specialised Weight Management Programme',
        ],
      },
    ],
  },
  {
    id: 'psychological',
    shortLabel: 'Psychological & Relationship',
    index: '04',
    title: 'Psychological Therapies and Relationship Wellness',
    tagline: 'Nurturing a Healthy Mind and Healthy Relationships',
    description:
      'Mental and emotional well-being is essential to living a fulfilling life. Our psychological services focus on helping individuals understand their thoughts, feelings and behaviours while developing healthier ways of responding to life’s challenges.',
    subgroups: [
      {
        label: 'A',
        title: 'Psychological Therapies',
        items: [
          'Indian Psychotherapy Approaches',
          'Cognitive Behavioural Therapy (CBT)',
          'Behaviour Therapy',
          'Acceptance and Commitment Therapy (ACT)',
          'Self-Exploration and Self-Awareness Techniques',
          'Supportive Listening Sessions',
          'Emotional Awareness and Regulation Techniques',
        ],
      },
      {
        label: 'B',
        title: 'Relationship and Family Therapies',
        items: [
          'Couple and Marital Counselling',
          'Pre-Marital Counselling',
          'Post-Marital Counselling',
          'Family Therapy',
          'Interpersonal Relationship Guidance',
          'Communication and Conflict Resolution Techniques',
        ],
      },
      {
        label: 'C',
        title: 'Personal Development & Behavioural Techniques',
        items: [
          'Positive Thinking Techniques',
          'Positive Self-Talk',
          'Concentration and Attention Training',
          'Role-Play Techniques',
          'Creative Visualisation',
          'Self-Hypnosis Techniques, where appropriately indicated',
        ],
      },
      {
        label: 'D',
        title: 'Stress & Emotional Management Programmes',
        items: [
          'Stress Management Programme',
          'Anger Management Programme',
          'Pain Coping and Management Support',
          'Relaxation Techniques',
          'Emotional Resilience Training',
          'EFT (Emotional Freedom Techniques)',
        ],
      },
    ],
  },
  {
    id: 'spiritual-awareness',
    shortLabel: 'Spiritual Awareness',
    index: '05',
    title: 'Spiritual Awareness and Self-Development',
    tagline: 'Discover Yourself. Develop Inner Awareness. Experience Inner Peace.',
    description:
      'Spiritual well-being is an important dimension of holistic health. Our spiritual awareness practices encourage individuals to explore their inner experiences, develop self-understanding and discover meaning and purpose in life.',
    simpleItemsHeading: 'Our practices include:',
    simpleItems: [
      'Who Am I? Meditation',
      'Self-Analysis Techniques',
      'Breath Observation Techniques',
      'Thought Observation and Awareness',
      'Yoga Nidra (Yogic Sleep)',
      'Kundalini and Chakra-based Meditation',
      'Feeling and Emotion Observation Techniques',
      'Scientific and Mindful Prayer Techniques',
      'Self-Inquiry and Introspection',
      'Guided Meditation and Inner Reflection',
    ],
    simpleItemsFooter:
      'These practices are intended to encourage self-awareness, mindfulness, inner calmness and personal growth.',
  },
];

export const THERAPIES_COMMITMENT = {
  heading: 'Our Commitment to Your Well-Being',
  intro:
    'We believe in understanding the individual as a whole and offering appropriate guidance rather than adopting a one-size-fits-all approach. Our multidisciplinary approach aims to help individuals:',
  outcomes: [
    'Develop greater awareness of their health.',
    'Adopt healthier lifestyle practices.',
    'Improve psychological and emotional well-being.',
    'Build healthier relationships.',
    'Develop self-confidence and resilience.',
    'Experience greater balance and quality of life.',
  ],
  ctaHeading: 'Take the First Step Towards a Healthier You',
  ctaText: 'You deserve to live a life filled with health, happiness, confidence and peace.',
};

export const LINE_OF_TREATMENT = {
  heading: 'Treating the Person as a Whole, Not Just Addressing the Symptoms',
  intro: [
    'In today’s fast-paced world, we often give more attention to maintaining our homes, vehicles and material possessions than caring for our own health. Busy schedules, stress, unhealthy eating habits, lack of physical activity and inadequate rest can gradually affect our physical and psychological well-being.',
    'Every healthcare approach has its own benefits, applications and limitations. At Enrich My Health, we believe well-being benefits from an integrated approach that considers the body, mind, lifestyle, relationships and inner self.',
  ],
  dimensions: [
    {
      index: '01',
      title: 'Naturopathy',
      subtitle: 'Reconnecting with Nature',
      description:
        'Emphasises natural lifestyle practices, nutrition and the relationship between human health and nature—promoting sustainable habits that complement appropriate medical care.',
      highlightsTitle: 'Five Elements of Nature',
      highlights: [
        { label: 'Earth', text: 'Stability and nourishment' },
        { label: 'Water', text: 'Hydration and cleansing practices' },
        { label: 'Fire', text: 'Energy and transformation' },
        { label: 'Air', text: 'Breathing and movement' },
        { label: 'Space', text: 'Openness and balance' },
      ],
    },
    {
      index: '02',
      title: 'Yoga',
      subtitle: 'Harmonising Body and Mind',
      description:
        'An integrated discipline uniting physical postures, breathing techniques, relaxation and meditation to build physical awareness, mental calmness and emotional balance.',
      highlights: [
        { label: 'Yogasanas', text: 'Flexibility, mobility, strength and body awareness' },
        { label: 'Pranayama', text: 'Awareness and control of breathing' },
        { label: 'Yogic Kriyas', text: 'Traditional cleansing under appropriate supervision' },
        { label: 'Meditation', text: 'Mindfulness, concentration and inner calmness' },
        { label: 'Relaxation', text: 'Stress management and mind-body relaxation' },
      ],
    },
    {
      index: '03',
      title: 'Psychology',
      subtitle: 'Understanding the Power of the Mind',
      description:
        'Physical and psychological health are deeply interconnected. Through psychosomatic understanding, counselling, psychotherapy and behavioural approaches, we help individuals build lasting emotional resilience.',
      highlights: [
        { text: 'Understand thoughts, emotions and behaviours' },
        { text: 'Manage stress and anxiety effectively' },
        { text: 'Develop emotional resilience and positive coping strategies' },
        { text: 'Improve self-confidence, self-esteem and relationships' },
        { text: 'Enhance overall psychological well-being and quality of life' },
      ],
      footerNote: 'A healthy mind is an important foundation for a healthier life.',
    },
    {
      index: '04',
      title: 'Spirituality',
      subtitle: 'Discovering Inner Peace and Purpose',
      description:
        'A journey of self-discovery, awareness and understanding one’s deeper purpose—cultivating peace, compassion, acceptance and gratitude through meditation, self-inquiry and introspection.',
      highlightsTitle: 'Questions Explored in Practice',
      highlights: [
        { text: 'Who am I?' },
        { text: 'What gives meaning and purpose to my life?' },
        { text: 'How can I develop inner peace?' },
        { text: 'How can I respond to life’s challenges with greater awareness?' },
        { text: 'How can I cultivate happiness, compassion and gratitude?' },
      ],
      footerNote:
        'When we develop awareness of our inner strengths, we approach life’s challenges with greater clarity, acceptance and resilience.',
    },
  ] as TreatmentDimension[],
  awarenessHeading: 'Awareness Is the Beginning of Change',
  awarenessPillars: [
    { title: 'Right Nutrition', description: 'Eating a balanced and appropriate diet.' },
    { title: 'Right Routine', description: 'Following healthy daily habits and maintaining adequate rest.' },
    { title: 'Right Movement', description: 'Incorporating suitable physical activity and yoga.' },
    { title: 'Right Mindset', description: 'Developing emotional awareness and healthy thinking patterns.' },
    { title: 'Right Relationships', description: 'Building positive and supportive social connections.' },
    { title: 'Inner Awareness', description: 'Practising mindfulness, reflection and self-understanding.' },
  ],
  personFirstHeading: 'We Focus on the Person, Not Just the Health Problem',
  personFirstRecommendations: [
    'Naturopathy and Lifestyle Guidance',
    'Yoga Therapy',
    'Psychological Counselling and Psychotherapy',
    'Relaxation and Meditation Practices',
    'Spiritual Awareness and Self-Development Techniques',
  ],
  personFirstNote:
    'Our approach is personalised—not every individual requires every therapy. We encourage coordination with qualified medical practitioners whenever medical assessment, diagnosis or treatment is required.',
  procedureSteps: [
    {
      step: 'Step 1',
      title: 'Comprehensive Case History & Health Assessment',
      description:
        'Every individual’s health journey begins with understanding their personal health history through a detailed case history form.',
      items: [
        'Personal and Medical History',
        'Present Health Concerns',
        'Lifestyle and Dietary Habits',
        'Sleep Patterns and Physical Activity',
        'Emotional and Psychological Well-being',
        'Family and Social Background',
        'Relevant Physical Measurements (Blood Pressure, Pulse, Height, Weight and BMI, where appropriate)',
      ],
    },
    {
      step: 'Step 2',
      title: 'Quality of Life Assessment',
      description:
        'We use standardised quality-of-life assessment tools, including relevant WHOQOL instruments, to understand different dimensions of well-being.',
      domainItems: [
        { label: 'Physical Health', text: 'Energy, mobility, pain, sleep and daily functioning.' },
        {
          label: 'Psychological Health',
          text: 'Emotional well-being, concentration, self-esteem and mental health.',
        },
        {
          label: 'Social Relationships',
          text: 'Personal relationships, social support and interpersonal well-being.',
        },
        {
          label: 'Environmental Well-being',
          text: 'Safety, living conditions, resources and surrounding environment.',
        },
      ],
      note: 'Where relevant, a specialised Spiritual Health Assessment Scale may also be included as part of our holistic assessment.',
    },
    {
      step: 'Step 3',
      title: 'Individualised Integrated Wellness Plan',
      description:
        'After reviewing the case history and assessment findings, our professionals identify suitable interventions tailored to the individual’s needs.',
      items: [
        'Appropriate Naturopathy and Lifestyle Practices',
        'Yoga and Breathing Exercises',
        'Psychological Counselling and Therapeutic Interventions',
        'Meditation and Relaxation Techniques',
        'Spiritual Awareness and Self-Inquiry Practices',
      ],
      note: 'The combination and intensity of interventions depend on individual suitability and professional recommendations.',
    },
    {
      step: 'Step 4',
      title: 'Follow-up and Progress Evaluation',
      description:
        'Holistic wellness is an ongoing process. We encourage regular follow-up to review progress, discuss challenges, reassess relevant health and quality-of-life indicators and adjust the wellness plan when necessary.',
      note: 'Our objective is to help individuals develop sustainable habits and improve their overall quality of life.',
    },
  ] as TreatmentStep[],
  closingTagline: 'Understand Your Health. Transform Your Lifestyle. Enrich Your Life.',
  closingSubtext:
    'At Enrich My Health, we bring together the wisdom of traditional wellness practices and the insights of modern psychological approaches to support a healthier, happier and more balanced life.',
};
