import type {
  AdaptiveExplanation,
  AssessmentQuestion,
  ConceptOverview,
  LearningMode,
  MisconceptionAnalysis,
  QuestionEvaluation,
  RealLifeExplanation,
  SimpleLanguageExplanation,
  StoryExplanation,
  VisualExplanation,
} from '../types/learning';

export const PHOTOSYNTHESIS_OVERVIEW: ConceptOverview = {
  mainConcept: 'Photosynthesis',
  summary:
    'Photosynthesis is the biological process by which green plants, algae, and certain bacteria capture sunlight energy and use it to convert water and carbon dioxide into glucose (sugar for food) and oxygen.',
  difficultyLevel: 'Foundational',
  estimatedMinutes: 8,
  sourceLabel: 'Sample Interactive Journey',
  subtopics: [
    {
      title: 'Role of Sunlight & Chlorophyll',
      brief: 'Light energy captured by chlorophyll pigments inside chloroplasts powers the entire chemical reaction.',
    },
    {
      title: 'Raw Inputs: Water & Carbon Dioxide',
      brief: 'Roots pull water upward while tiny leaf pores (stomata) draw carbon dioxide gas from the surrounding air.',
    },
    {
      title: 'Energy Conversion into Glucose',
      brief: 'Light-driven reactions rearrange carbon, hydrogen, and oxygen atoms into energy-rich glucose molecules.',
    },
    {
      title: 'Oxygen Release',
      brief: 'Oxygen gas produced from splitting water molecules exits the leaf into the atmosphere.',
    },
  ],
  keyTerminology: [
    {
      term: 'Chloroplast',
      definition: 'The microscopic green compartment inside plant cells where photosynthesis takes place.',
    },
    {
      term: 'Chlorophyll',
      definition: 'The green pigment inside chloroplasts that absorbs sunlight energy.',
    },
    {
      term: 'Stomata',
      definition: 'Tiny adjustable pores on the underside of leaves that let carbon dioxide in and oxygen out.',
    },
    {
      term: 'Glucose',
      definition: 'A simple sugar molecule (C6H12O6) that stores chemical energy for the plant to grow and repair itself.',
    },
  ],
  prerequisites: ['States of matter (gas and liquid)', 'Basic idea of energy and food'],
};

export const PHOTOSYNTHESIS_STORY: StoryExplanation = {
  title: 'Pip the Sprout and the Sunlit Kitchen',
  setting: 'A quiet glasshouse at sunrise, where a young green sprout named Pip wakes up hungry without legs to walk to a grocery store.',
  characters: [
    {
      name: 'Pip',
      roleInStory: 'A small green sprout rooted in a clay pot',
      conceptParallel: 'The plant organism that needs chemical food to grow',
    },
    {
      name: 'Chloro',
      roleInStory: 'The solar chef working inside Pip’s green leaves',
      conceptParallel: 'Chlorophyll inside chloroplasts capturing light energy',
    },
    {
      name: 'The Breeze & Roots Crew',
      roleInStory: 'Delivery couriers bringing air and moisture to the kitchen',
      conceptParallel: 'Stomata absorbing CO2 and roots transporting H2O',
    },
  ],
  chapters: [
    {
      heading: 'Chapter 1: Morning Deliveries',
      narrative:
        'Pip cannot walk out for breakfast, so Pip relies on two silent deliveries. Deep below the soil, Pip’s roots sip cool water droplets and send them climbing up the stem. Meanwhile, tiny doors underneath Pip’s leaves swing open to welcome carbon dioxide drifting in the morning air.',
      conceptConnection:
        'Plants gather two raw ingredients: water (H2O) absorbed by roots and carbon dioxide (CO2) entering through leaf stomata.',
    },
    {
      heading: 'Chapter 2: Turning On the Solar Stove',
      narrative:
        'Having flour and water on a kitchen counter doesn’t bake bread—you need heat from an oven. As golden sunlight hits Pip’s leaves, Chloro catches those light rays and uses their energy to split the water apart and combine it with carbon dioxide.',
      conceptConnection:
        'Sunlight is the energy source—not a physical ingredient—absorbed by chlorophyll to drive the chemical transformation.',
    },
    {
      heading: 'Chapter 3: Fresh Sugar and a Breath of Fresh Air',
      narrative:
        'By midday, Pip’s sunlit kitchen finishes cooking warm packets of glucose sugar to build new stems and leaves. Leftover oxygen bubbles out through the leaf doors into the glasshouse, refreshing the air for everyone else.',
      conceptConnection:
        'Photosynthesis outputs glucose (stored chemical energy for the plant) and releases oxygen gas (O2) as a byproduct.',
    },
  ],
  shortTakeaway:
    'Sunlight acts as the power source, while water and carbon dioxide are the building materials plants combine inside leaves to make sugar and oxygen.',
  comprehensionQuestion: {
    question: 'In Pip’s sunlit kitchen, why couldn’t Pip make food at midnight even with plenty of water and carbon dioxide?',
    hint: 'Think about what turns the kitchen stove on.',
    answerExplanation:
      'Water and carbon dioxide are only raw ingredients; without sunlight energy captured by chlorophyll, the plant has no power to combine them into glucose.',
  },
};

export const PHOTOSYNTHESIS_VISUAL: VisualExplanation = {
  title: 'How a Leaf Turns Light into Stored Sugar',
  diagramCaption: 'Flow of inputs, light-powered reaction inside chloroplasts, and outputs.',
  mermaidCode: `flowchart TD
  A["Sunlight Energy"] --> C["Chloroplast & Chlorophyll"]
  B["Water H2O from Roots"] --> C
  D["Carbon Dioxide CO2 via Stomata"] --> C
  C --> E["Light Reactions: Split Water & Capture Energy"]
  E --> F["Sugar Synthesis: Build Glucose C6H12O6"]
  E --> G["Release Oxygen O2 into Air"]`,
  steps: [
    {
      stepNumber: 1,
      label: 'Capture Sunlight',
      visualCue: 'Golden rays striking green chlorophyll discs',
      explanation: 'Chlorophyll pigments absorb red and blue wavelengths of sunlight to energize electrons.',
    },
    {
      stepNumber: 2,
      label: 'Draw In Water & Gas',
      visualCue: 'Blue water rising up stems + air entering leaf pores',
      explanation: 'Xylem vessels deliver water from soil, while stomata pores let carbon dioxide diffuse into leaf cells.',
    },
    {
      stepNumber: 3,
      label: 'Split & Rearrange Atoms',
      visualCue: 'Water splits; carbon atoms link into rings',
      explanation: 'Captured solar energy breaks water apart and stitches carbon dioxide and hydrogen into glucose.',
    },
    {
      stepNumber: 4,
      label: 'Store Sugar & Release Oxygen',
      visualCue: 'Sugar packets flowing down + oxygen drifting up',
      explanation: 'Glucose feeds plant growth while excess oxygen exits the leaf into the air.',
    },
  ],
  visualSummary: '6 CO2 + 6 H2O + Light Energy → C6H12O6 (Glucose) + 6 O2 (Oxygen)',
  plainLanguageWalkthrough:
    'Follow the diagram from top to middle: light, water, and air meet inside the green chloroplast. The chloroplast uses light energy to turn water and carbon dioxide into sugar for the plant and oxygen for the air.',
};

export const PHOTOSYNTHESIS_REALLIFE: RealLifeExplanation = {
  title: 'Photosynthesis in Everyday Life',
  introHook: 'Even though plants look still, their leaves run the same energy-capture principles we engineer into clean homes and kitchens.',
  examples: [
    {
      scenarioTitle: 'A Rooftop Solar Panel Charging a Home Battery',
      everydayContext:
        'Imagine solar panels on a house roof soaking up afternoon sun to charge a lithium battery inside the garage.',
      howConceptWorks:
        'Sunlight itself is not stored as light—the panels convert solar energy into electrical energy, which is then locked inside chemical bonds in the battery so the house can run lights later at night.',
      theoryLink:
        'Chlorophyll works like biological solar cells, and glucose acts like the plant’s chemical battery—storing daytime sunlight energy for growth day and night.',
    },
    {
      scenarioTitle: 'Baking Bread with Ingredients + Oven Electricity',
      everydayContext:
        'You place flour, water, and yeast in a pan, then turn on an electric oven to bake a loaf of bread.',
      howConceptWorks:
        'Flour and water are the matter (ingredients) that become the bread, while electricity is the energy that drives the baking change. You cannot eat electricity, and ingredients alone stay raw dough without energy.',
      theoryLink:
        'Water and carbon dioxide are the plant’s raw ingredients, while sunlight is strictly the energy source driving the reaction—not a material that becomes part of the sugar’s mass.',
    },
  ],
  applicationQuestion: {
    prompt: 'If you place a healthy houseplant inside a dark closet and keep watering its soil every day, why will it eventually weaken?',
    guidingClue: 'Compare watering the plant to putting dough into an unplugged oven.',
    sampleAnswer:
      'Water provides one raw material, but without sunlight the plant has no energy source to run photosynthesis and produce new glucose food.',
  },
};

export const PHOTOSYNTHESIS_SIMPLE: SimpleLanguageExplanation = {
  title: 'Photosynthesis Made Clear',
  coreIdeaInOneSentence: 'Plants make their own sugar food by using sunlight to combine water and a gas from the air.',
  shortSentences: [
    'Plants do not eat food through a mouth like animals do.',
    'Instead, plants make their own food inside their green leaves.',
    'First, roots pull water up from the soil.',
    'Next, tiny holes in the leaves take in carbon dioxide gas from the air.',
    'Sunlight hits the green color in the leaves and gives the plant energy.',
    'The plant uses that light energy to turn water and gas into sugar called glucose.',
    'At the same time, the plant releases fresh oxygen gas back into the air.',
  ],
  termGlossary: [
    { word: 'Photosynthesis', everydayMeaning: 'Literally "putting together with light"—how plants make food.' },
    { word: 'Chlorophyll', everydayMeaning: 'The green material in leaves that catches sunlight.' },
    { word: 'Carbon dioxide', everydayMeaning: 'An invisible gas in the air that people breathe out and plants take in.' },
    { word: 'Glucose', everydayMeaning: 'A simple sugar that gives the plant energy to grow.' },
  ],
  simpleExample:
    'Think of a green leaf like a tiny solar-powered kitchen: water and air go in, sunlight powers the kitchen, sugar feeds the plant, and oxygen comes out.',
  quickSummary: 'Water + Carbon Dioxide + Sunlight = Plant Sugar (Glucose) + Oxygen.',
};

export const PHOTOSYNTHESIS_QUIZ_ATTEMPT_1: AssessmentQuestion[] = [
  {
    id: 'photo_q1',
    type: 'multiple_choice',
    subtopic: 'Role of Sunlight & Chlorophyll',
    prompt: 'What provides the energy needed to power photosynthesis?',
    options: ['Sunlight absorbed by chlorophyll', 'Water pulled up from the soil', 'Mineral nutrients in the dirt', 'Oxygen gas in the air'],
    correctAnswer: 'Sunlight absorbed by chlorophyll',
    rubricNotes: 'Learner distinguishes sunlight as the energy source rather than water or soil nutrients.',
  },
  {
    id: 'photo_q2',
    type: 'multiple_choice',
    subtopic: 'Raw Inputs: Water & Carbon Dioxide',
    prompt: 'Which two raw materials do plants combine to build glucose?',
    options: [
      'Water and carbon dioxide',
      'Oxygen and nitrogen',
      'Soil rocks and oxygen',
      'Sunlight and chlorophyll',
    ],
    correctAnswer: 'Water and carbon dioxide',
    rubricNotes: 'Learner identifies H2O and CO2 as the chemical reactants.',
  },
  {
    id: 'photo_q3',
    type: 'true_false',
    subtopic: 'Oxygen Release',
    prompt: 'True or False: Plants release oxygen gas into the air as a product of photosynthesis.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    rubricNotes: 'Oxygen is produced alongside glucose.',
  },
  {
    id: 'photo_q4',
    type: 'short_answer',
    subtopic: 'Energy Conversion into Glucose',
    prompt: 'In one or two sentences, why do plants make glucose?',
    correctAnswer: 'Plants make glucose to store chemical energy and use as food for growth and repair.',
    rubricNotes: 'Mentions food, energy storage, fuel, or building/growing the plant.',
  },
];

export const PHOTOSYNTHESIS_QUIZ_ATTEMPT_2: AssessmentQuestion[] = [
  {
    id: 'photo_r1',
    type: 'multiple_choice',
    subtopic: 'Role of Sunlight & Chlorophyll',
    prompt: 'If a plant gets plenty of water and carbon dioxide in a pitch-black room, what happens to photosynthesis?',
    options: [
      'It stops because there is no light energy to drive the reaction',
      'It speeds up because the plant drinks more water',
      'It switches to using soil minerals for energy instead',
      'It continues normally using oxygen gas as fuel',
    ],
    correctAnswer: 'It stops because there is no light energy to drive the reaction',
    rubricNotes: 'Applies the distinction between raw materials and energy source.',
  },
  {
    id: 'photo_r2',
    type: 'true_false',
    subtopic: 'Role of Sunlight & Chlorophyll',
    prompt: 'True or False: Water provides the physical energy that powers the plant’s chemical kitchen, just like sunlight.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    rubricNotes: 'Water is a chemical raw ingredient; sunlight provides the energy.',
  },
  {
    id: 'photo_r3',
    type: 'short_answer',
    subtopic: 'Raw Inputs: Water & Carbon Dioxide',
    prompt: 'Compare the roles of sunlight and water in photosynthesis using a short everyday comparison.',
    correctAnswer: 'Sunlight is like electricity powering an oven or solar panel, while water is an ingredient like flour in dough.',
    rubricNotes: 'Clearly separates energy driver (sunlight) from material ingredient (water).',
  },
];

export function evaluateSampleQuizLocally(
  questions: AssessmentQuestion[],
  userAnswers: Record<string, string>,
  previousMode: LearningMode,
  priorConceptsNeedingPractice: string[] = []
): {
  evaluations: QuestionEvaluation[];
  misconceptionAnalysis: MisconceptionAnalysis;
  adaptiveExplanation: AdaptiveExplanation | null;
} {
  const evaluations: QuestionEvaluation[] = questions.map((q) => {
    const raw = (userAnswers[q.id] || '').trim();
    let isCorrect = false;
    let feedback = '';

    if (q.type === 'short_answer') {
      const lower = raw.toLowerCase();
      if (q.id === 'photo_q4') {
        isCorrect = /(energy|food|sugar|grow|growth|fuel|store)/.test(lower) && raw.length >= 6;
      } else {
        isCorrect =
          /(sun|light|energy|power|oven|solar|electricity)/.test(lower) &&
          /(water|ingredient|material|dough|flour|input)/.test(lower);
      }
      feedback = isCorrect
        ? 'Your explanation captures the core functional idea clearly.'
        : `Good effort! Focus on this key point: ${q.correctAnswer}`;
    } else {
      isCorrect = raw.toLowerCase() === q.correctAnswer.toLowerCase();
      if (isCorrect) {
        feedback = 'Accurate answer—this part of the process is clear.';
      } else if (q.id === 'photo_q1' || q.id === 'photo_r2') {
        feedback =
          'Common mix-up! Water and soil nutrients are important for a plant, but they do not supply the energy that runs photosynthesis—sunlight does.';
      } else {
        feedback = `Not quite. Here is the key distinction: ${q.correctAnswer}.`;
      }
    }

    return {
      questionId: q.id,
      subtopic: q.subtopic,
      userAnswer: raw || '(No answer provided)',
      isCorrect,
      feedback,
      correctAnswerSummary: q.correctAnswer,
    };
  });

  const understood = Array.from(new Set(evaluations.filter((e) => e.isCorrect).map((e) => e.subtopic)));
  const needingPractice = Array.from(new Set(evaluations.filter((e) => !e.isCorrect).map((e) => e.subtopic)));
  const repeatedMistakes = needingPractice.filter((sub) => priorConceptsNeedingPractice.includes(sub));
  const hasGaps = needingPractice.length > 0;
  const correctCount = evaluations.filter((e) => e.isCorrect).length;

  const overallStatus: MisconceptionAnalysis['overallStatus'] =
    correctCount === evaluations.length
      ? 'Strong Progress'
      : correctCount >= Math.ceil(evaluations.length / 2)
      ? 'Developing Understanding'
      : 'Needs Review';

  const misconceptions = evaluations
    .filter((e) => !e.isCorrect)
    .map((e) => {
      if (e.subtopic.includes('Sunlight')) {
        return {
          subtopic: e.subtopic,
          linkedConcept: 'Energy Source vs. Raw Material (Sunlight vs. Water)',
          likelyMisconception:
            'This answer may suggest treating water or soil nutrients as the energy source that powers photosynthesis rather than as raw material.',
          whyConfusionHappens:
            'Because we water plants to keep them alive, it is easy to assume water acts like "fuel" or food rather than a raw chemical ingredient.',
          evidenceFromAnswer: `Selected/written response: "${e.userAnswer}"`,
          confidenceLevel: 'Likely Pattern' as const,
          targetedCorrectiveExplanation:
            'Water supplies hydrogen and oxygen atoms (building blocks), while sunlight absorbed by chlorophyll supplies the actual energy needed to snap those atoms together into glucose.',
          recommendedMode: (previousMode === 'reallife' ? 'story' : 'reallife') as LearningMode,
        };
      }
      return {
        subtopic: e.subtopic,
        linkedConcept: e.subtopic,
        likelyMisconception: `This response could indicate some uncertainty around how ${e.subtopic.toLowerCase()} connects to inputs and outputs.`,
        whyConfusionHappens: 'Scientific terms can blend together when learned all at once without a visual or everyday anchor.',
        evidenceFromAnswer: `Selected/written response: "${e.userAnswer}"`,
        confidenceLevel: 'Needs More Evidence' as const,
        targetedCorrectiveExplanation: `Revisit the core relationship: ${e.correctAnswerSummary}`,
        recommendedMode: (previousMode === 'visual' ? 'simple' : 'visual') as LearningMode,
      };
    });

  const misconceptionAnalysis: MisconceptionAnalysis = {
    hasGaps,
    overallStatus,
    conceptsUnderstood: understood,
    conceptsNeedingPractice: needingPractice,
    repeatedMistakes,
    misconceptions,
    uncertaintyDisclaimer:
      'These interpretations are possibilities inferred from one short response, not confirmed facts about how you think. A quick follow-up question helps verify whether the gap was a concept mix-up or a simple misread.',
    recommendedNextActivity: hasGaps
      ? 'Review the adapted explanation below, then try a quick 3-question reassessment to check the new mental model.'
      : 'Try exploring another learning mode (such as Visual or Real-Life) or start a new concept to broaden your study.',
  };

  let adaptiveExplanation: AdaptiveExplanation | null = null;
  if (hasGaps) {
    const switchedStrategy: LearningMode = previousMode === 'reallife' ? 'story' : 'reallife';
    const focusesSunlight = needingPractice.some((s) => s.includes('Sunlight'));

    adaptiveExplanation = focusesSunlight
      ? {
          targetSubtopic: 'Role of Sunlight & Chlorophyll',
          previousApproachNote: `Previous mode (${previousMode}) introduced the pieces together, which can blur materials vs. energy.`,
          switchedStrategy,
          whyMisunderstandingHappened:
            'In everyday speech we say "feed the plant water," so learners naturally assume water gives the plant energy. In reality, water is like bricks or flour—useful material, but powerless until an energy source puts it together.',
          newExplanationTitle: 'Think of a Leaf as a Solar-Powered Bakery',
          newAnalogyOrExample:
            'Imagine mixing flour and water in a bowl on your kitchen counter. Even if you add the best water in the world, the dough never bakes into bread until you turn on the oven! For a plant, water and carbon dioxide are the raw dough—and sunlight is the electricity powering the oven.',
          adaptedExplanationSteps: [
            'Water (from roots) and carbon dioxide (from air) are the physical ingredients—they provide the atoms.',
            'Sunlight is pure energy—it does not add mass, it powers the chemical reaction.',
            'Chlorophyll acts like tiny solar panels that catch sunlight so the leaf can assemble those ingredients into glucose sugar.',
          ],
          keyClarification: 'Water supplies building atoms; sunlight supplies the energy to snap them together into sugar.',
        }
      : {
          targetSubtopic: needingPractice[0] || 'Photosynthesis Flow',
          previousApproachNote: `Shifting away from ${previousMode} mode into a concrete everyday breakdown.`,
          switchedStrategy,
          whyMisunderstandingHappened:
            'When inputs and outputs are memorized as a list, it is easy to swap which gas goes in and which comes out.',
          newExplanationTitle: 'The Leaf Exchange: What Enters vs. What Exits',
          newAnalogyOrExample:
            'Think of a leaf like a sunlit workshop with a "Materials In" door and a "Finished Goods Out" door. Water and carbon dioxide walk in; sunlight runs the tools; glucose stays to build the plant while oxygen walks out.',
          adaptedExplanationSteps: [
            'IN: Water from roots + Carbon dioxide through leaf pores.',
            'POWER: Sunlight captured by green chlorophyll.',
            'OUT: Glucose sugar (kept as plant energy) + Oxygen gas (released to air).',
          ],
          keyClarification: 'Plants take in CO2 and release O2 during photosynthesis—the opposite of human breathing.',
        };
  }

  return { evaluations, misconceptionAnalysis, adaptiveExplanation };
}
