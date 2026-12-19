import type {
  ConceptDependencyMap,
  LearningMode,
  TranslatedExplanation,
} from '../types/learning';

export const PHOTOSYNTHESIS_DEPENDENCY_MAP: ConceptDependencyMap = {
  targetConcept: 'Photosynthesis',
  summary:
    'Understanding photosynthesis becomes much easier when you first feel comfortable with energy vs. matter, gases in air, and the basic job of plant cells.',
  mermaidCode: `flowchart LR
  P1["Energy vs. Matter"] --> P3["Plant Leaf Structures"]
  P2["Gases & Molecules"] --> P3
  P1 --> T["Photosynthesis"]
  P2 --> T
  P3 --> T`,
  prerequisites: [
    {
      id: 'P1',
      title: 'Energy vs. Matter (Fuel vs. Ingredients)',
      importance: 'Essential',
      dependsOnIds: [],
      primerSummary:
        'Matter is physical stuff with mass (like water and air). Energy is what drives a change (like sunlight or electricity) without becoming a physical ingredient itself.',
      whyItMatters:
        'Without separating energy from matter, learners often mistake water or soil dirt for the energy source of photosynthesis.',
      quickExample:
        'In a toaster, the bread is matter and electricity is the energy that changes it.',
    },
    {
      id: 'P2',
      title: 'Gases & Molecules in Air',
      importance: 'Essential',
      dependsOnIds: [],
      primerSummary:
        'Air is made of invisible gases including carbon dioxide (CO2) and oxygen (O2). Chemical reactions rearrange atoms inside molecules to create new substances.',
      whyItMatters:
        'Plants literally build most of their physical weight from invisible carbon dioxide gas in the air combined with water.',
      quickExample:
        'Fizzy soda bubbles are carbon dioxide gas dissolved in liquid water.',
    },
    {
      id: 'P3',
      title: 'Basic Plant Leaf Structures',
      importance: 'Helpful',
      dependsOnIds: ['P1', 'P2'],
      primerSummary:
        'Leaves contain green cells packed with chloroplasts (holding green chlorophyll pigment), tiny air pores (stomata), and water-carrying tubes (xylem).',
      whyItMatters:
        'Knowing where each ingredient enters makes it easy to trace how sunlight, water, and gas meet in the same place.',
      quickExample:
        'Stomata open and close like microscopic window blinds on the underside of a leaf.',
    },
  ],
  diagnosticQuestions: [
    {
      id: 'dep_q1',
      prerequisiteId: 'P1',
      prerequisiteTitle: 'Energy vs. Matter',
      prompt: 'When you plug in a kettle to boil water, which one is the energy source?',
      options: ['Electricity powering the heater', 'The water inside the kettle', 'The steam rising upward'],
      correctAnswer: 'Electricity powering the heater',
      quickRefresher:
        'Just like electricity drives the kettle without turning into water, sunlight drives photosynthesis without turning into plant mass.',
    },
    {
      id: 'dep_q2',
      prerequisiteId: 'P2',
      prerequisiteTitle: 'Gases & Molecules in Air',
      prompt: 'Which statement about carbon dioxide (CO2) is true?',
      options: [
        'It is a real gas made of carbon and oxygen atoms',
        'It is pure empty space with zero weight',
        'It is the same gas humans depend on to breathe in',
      ],
      correctAnswer: 'It is a real gas made of carbon and oxygen atoms',
      quickRefresher:
        'Even though we cannot see CO2, it carries carbon atoms that plants link together to form solid glucose sugar.',
    },
    {
      id: 'dep_q3',
      prerequisiteId: 'P3',
      prerequisiteTitle: 'Basic Plant Leaf Structures',
      prompt: 'How do gases like carbon dioxide normally enter a plant leaf?',
      options: ['Through tiny pores called stomata', 'Through solid bark on the trunk', 'Only through the flowers'],
      correctAnswer: 'Through tiny pores called stomata',
      quickRefresher:
        'Stomata are microscopic openings on leaf surfaces that let CO2 enter and oxygen exit.',
    },
  ],
};

export const PHOTOSYNTHESIS_HINDI_TRANSLATIONS: Record<LearningMode, TranslatedExplanation> = {
  story: {
    mode: 'story',
    language: 'hi',
    translatedTitle: 'पिप अंकुर और धूप से चलने वाली रसोई (Story Mode)',
    coreSummary:
      'यह कहानी बताती है कि एक छोटा पौधा कैसे सूर्य के प्रकाश (Sunlight) की ऊर्जा से पानी (Water) और कार्बन डाइऑक्साइड (Carbon Dioxide) मिलाकर अपना भोजन बनाता है।',
    sections: [
      {
        heading: 'अध्याय 1: सुबह की आपूर्ति (Morning Deliveries)',
        body: 'पिप बाज़ार नहीं जा सकता, इसलिए उसकी जड़ें मिट्टी से पानी (H2O) खींचकर ऊपर भेजती हैं। वहीं पत्तियों के नीचे मौजूद छोटे छिद्र (Stomata) हवा से कार्बन डाइऑक्साइड (CO2) अंदर लेते हैं।',
        keyNote: 'कच्ची सामग्री: पानी (H2O) और कार्बन डाइऑक्साइड (CO2)।',
      },
      {
        heading: 'अध्याय 2: सौर चूल्हा चालू होना (Solar Stove Turns On)',
        body: 'जैसे बिना बिजली के ओवन में केक नहीं पकता, वैसे ही बिना ऊर्जा के पत्तियाँ भोजन नहीं बना सकतीं। जब धूप पत्तियों पर पड़ती है, तब क्लोरोफिल (Chlorophyll) प्रकाश ऊर्जा को पकड़ता है और रासायनिक क्रिया शुरू करता है।',
        keyNote: 'सूर्य का प्रकाश ऊर्जा का स्रोत (energy source) है, न कि केवल एक कच्चा पदार्थ।',
      },
      {
        heading: 'अध्याय 3: ग्लूकोज़ और ताज़ी ऑक्सीजन',
        body: 'इस प्रक्रिया से पौधे के लिए ग्लूकोज़ (Glucose) नामक शर्करा तैयार होती है, जो बढ़ने के काम आती है। साथ ही अतिरिक्त ऑक्सीजन (Oxygen) गैस हवा में छोड़ दी जाती है।',
        keyNote: 'उत्पाद (Outputs): Glucose (ऊर्जा भंडार) + Oxygen (O2)।',
      },
    ],
    preservedTerms: [
      {
        englishTerm: 'Chlorophyll',
        hindiEquivalent: 'पर्णहरित / क्लोरोफिल',
        meaningInContext: 'पत्तियों में पाया जाने वाला हरा वर्णक (pigment) जो सूर्य का प्रकाश सोखता है।',
      },
      {
        englishTerm: 'Stomata',
        hindiEquivalent: 'रंध्र / स्टोमेटा',
        meaningInContext: 'पत्तियों की सतह पर सूक्ष्म छिद्र जिनसे CO2 अंदर आती है और O2 बाहर जाती है।',
      },
      {
        englishTerm: 'Glucose',
        hindiEquivalent: 'ग्लूकोज़',
        meaningInContext: 'एक सरल शर्करा (C6H12O6) जो पौधे को बढ़ने के लिए रासायनिक ऊर्जा देती है।',
      },
      {
        englishTerm: 'Photosynthesis',
        hindiEquivalent: 'प्रकाश संश्लेषण',
        meaningInContext: 'प्रकाश की सहायता से पानी और CO2 को भोजन में बदलने की प्रक्रिया।',
      },
    ],
    takeaway:
      'सूर्य का प्रकाश केवल ऊर्जा (power source) देता है; पानी और कार्बन डाइऑक्साइड वास्तविक सामग्री हैं जिनसे पौधा ग्लूकोज़ और ऑक्सीजन बनाता है।',
    consistencyNote: 'Pre-authored Hindi Language Bridge sample aligned with the English Story Mode.',
  },
  visual: {
    mode: 'visual',
    language: 'hi',
    translatedTitle: 'पत्ती प्रकाश को शर्करा में कैसे बदलती है (Visual Mode)',
    coreSummary:
      'सूर्य का प्रकाश (Sunlight), पानी (Water) और कार्बन डाइऑक्साइड (CO2) क्लोरोप्लास्ट (Chloroplast) में मिलकर ग्लूकोज़ और ऑक्सीजन बनाते हैं।',
    sections: [
      {
        heading: 'चरण 1: प्रकाश का अवशोषण (Capture Sunlight)',
        body: 'क्लोरोफिल (Chlorophyll) लाल और नीले रंग की प्रकाश तरंगों को अवशोषित कर इलेक्ट्रॉन को ऊर्जा देता है।',
      },
      {
        heading: 'चरण 2: पानी और गैस का प्रवेश',
        body: 'जाइलम (Xylem) जड़ों से पानी ऊपर लाता है और स्टोमेटा (Stomata) हवा से CO2 अंदर लाते हैं।',
      },
      {
        heading: 'चरण 3: अणुओं का पुनर्विन्यास (Split & Rearrange)',
        body: 'सौर ऊर्जा पानी के अणुओं को तोड़ती है और कार्बन डाइऑक्साइड व हाइड्रोजन को जोड़कर ग्लूकोज़ बनाती है।',
      },
      {
        heading: 'चरण 4: भोजन संग्रह और ऑक्सीजन उत्सर्जन',
        body: 'ग्लूकोज़ पौधे की वृद्धि के लिए जमा होता है और अतिरिक्त ऑक्सीजन (O2) हवा में निकल जाती है।',
      },
    ],
    preservedTerms: [
      {
        englishTerm: 'Chloroplast',
        hindiEquivalent: 'हरितलवक / क्लोरोप्लास्ट',
        meaningInContext: 'पौधे की कोशिका का वह भाग जहाँ प्रकाश संश्लेषण होता है।',
      },
      {
        englishTerm: 'Xylem',
        hindiEquivalent: 'जाइलम',
        meaningInContext: 'जड़ों से पत्तियों तक पानी ले जाने वाली सूक्ष्म नलिकाएँ।',
      },
      {
        englishTerm: 'Carbon Dioxide (CO2)',
        hindiEquivalent: 'कार्बन डाइऑक्साइड',
        meaningInContext: 'हवा में मौजूद गैस जो ग्लूकोज़ बनाने के लिए कार्बन देती है।',
      },
    ],
    takeaway: '6 CO2 + 6 H2O + Light Energy → C6H12O6 (Glucose) + 6 O2 (Oxygen).',
    consistencyNote: 'Pre-authored Hindi Language Bridge sample aligned with the English Visual Mode.',
  },
  reallife: {
    mode: 'reallife',
    language: 'hi',
    translatedTitle: 'दैनिक जीवन में प्रकाश संश्लेषण (Real-Life Mode)',
    coreSummary:
      'सोलर पैनल (Solar Panel) और रसोई के ओवन जैसे दैनिक उदाहरण बताते हैं कि ऊर्जा (energy) और सामग्री (ingredients) में क्या अंतर है।',
    sections: [
      {
        heading: 'उदाहरण 1: छत का सोलर पैनल और होम बैटरी',
        body: 'जैसे सोलर पैनल धूप को पकड़कर बैटरी में रासायनिक ऊर्जा के रूप में भरता है, वैसे ही क्लोरोफिल (Chlorophyll) दिन की धूप को ग्लूकोज़ (Glucose) में संचित करता है।',
        keyNote: 'ग्लूकोज़ पौधे की रासायनिक बैटरी (chemical battery) जैसा है।',
      },
      {
        heading: 'उदाहरण 2: ओवन में ब्रेड पकाना',
        body: 'आटा और पानी सामग्री हैं जिनसे ब्रेड बनती है, जबकि बिजली केवल पकाने की ऊर्जा देती है। बिना धूप (ऊर्जा) के पानी और हवा भी भोजन नहीं बन सकते।',
        keyNote: 'पानी = सामग्री; सूर्य का प्रकाश = ऊर्जा।',
      },
    ],
    preservedTerms: [
      {
        englishTerm: 'Chemical Energy',
        hindiEquivalent: 'रासायनिक ऊर्जा',
        meaningInContext: 'अणुओं के बंधों (bonds) में संग्रहीत ऊर्जा जिसे पौधा बाद में उपयोग करता है।',
      },
      {
        englishTerm: 'Reactants',
        hindiEquivalent: 'अभिकारक',
        meaningInContext: 'वे प्रारंभिक सामग्री (H2O और CO2) जो क्रिया में भाग लेती हैं।',
      },
    ],
    takeaway: 'यदि किसी पौधे को अंधेरे कमरे में रखकर केवल पानी दिया जाए, तो ऊर्जा की कमी से वह भोजन नहीं बना पाएगा।',
    consistencyNote: 'Pre-authored Hindi Language Bridge sample aligned with the English Real-Life Mode.',
  },
  simple: {
    mode: 'simple',
    language: 'hi',
    translatedTitle: 'आसान भाषा में प्रकाश संश्लेषण (Simple Mode)',
    coreSummary: 'पौधे सूर्य की रोशनी की मदद से पानी और हवा की गैस को मिलाकर अपना मीठा भोजन (sugar) बनाते हैं।',
    sections: [
      {
        heading: 'छोटे और स्पष्ट चरण',
        body: '1. पौधे जानवरों की तरह मुँह से खाना नहीं खाते।\n2. वे अपनी हरी पत्तियों के अंदर खुद भोजन बनाते हैं।\n3. जड़ें मिट्टी से पानी खींचती हैं।\n4. पत्तियों के छोटे छेद (Stomata) हवा से कार्बन डाइऑक्साइड गैस लेते हैं।\n5. धूप हरी पत्तियों को ऊर्जा देती है।\n6. इस ऊर्जा से पानी और गैस ग्लूकोज़ शर्करा (sugar) में बदल जाते हैं।\n7. साथ ही ताज़ी ऑक्सीजन गैस बाहर हवा में निकलती है।',
      },
      {
        heading: 'एक आसान उदाहरण',
        body: 'पत्ती को सौर ऊर्जा से चलने वाली छोटी रसोई समझें: पानी और हवा अंदर आते हैं, धूप चूल्हा चलाती है, शर्करा पौधे को मिलती है और ऑक्सीजन बाहर जाती है।',
      },
    ],
    preservedTerms: [
      {
        englishTerm: 'Glucose',
        hindiEquivalent: 'ग्लूकोज़ (सरल शर्करा)',
        meaningInContext: 'वह मीठा ईंधन जो पौधे को बढ़ने की ताकत देता है।',
      },
      {
        englishTerm: 'Oxygen (O2)',
        hindiEquivalent: 'ऑक्सीजन गैस',
        meaningInContext: 'वह ताज़ी गैस जो पौधे बाहर हवा में छोड़ते हैं।',
      },
      {
        englishTerm: 'Chlorophyll',
        hindiEquivalent: 'क्लोरोफिल',
        meaningInContext: 'पत्तियों का हरा हिस्सा जो सूरज की रोशनी पकड़ता है।',
      },
    ],
    takeaway: 'पानी + कार्बन डाइऑक्साइड + धूप = पौधे की शर्करा (Glucose) + ऑक्सीजन।',
    consistencyNote: 'Pre-authored Hindi Language Bridge sample aligned with the English Simple Language Mode.',
  },
};
