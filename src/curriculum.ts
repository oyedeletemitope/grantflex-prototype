export type Choice = { id: string; text: string; feedback: string };
export type Question = {
  id: string;
  type: "choice" | "eligibility" | "match";
  title: string;
  context: string;
  options?: Choice[];
  answer: string | Record<string, string>;
  pairs?: { id: string; text: string }[];
  targets?: { id: string; text: string }[];
  explanation: string;
};
export type Level = {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  minutes?: number;
  intro?: string;
  points?: { title: string; body: string }[];
  example?: string;
  takeaway?: string;
  questions?: Question[];
};
export const donorScenario =
  "A fictional NGO has been registered in Nigeria for two years. It needs ₦8 million for a 12-month water and sanitation project.";
export const donors = [
  {
    name: "GreenRoots Fund",
    focus: "Forestry",
    country: "Nigeria",
    amount: "₦10 million",
    years: "1 year",
  },
  {
    name: "ClearWater Foundation",
    focus: "Water & sanitation",
    country: "Nigeria",
    amount: "₦12 million",
    years: "2 years",
  },
  {
    name: "Horizon Community Fund",
    focus: "Water & sanitation",
    country: "Nigeria",
    amount: "₦15 million",
    years: "5 years",
  },
];
export const levels: Level[] = [
  {
    id: "landscape",
    title: "Funding Landscape",
    subtitle: "Understand who funds what.",
    category: "THE FOUNDATIONS",
    minutes: 6,
    intro:
      "Good fundraising starts with understanding the landscape. Learn to recognise different funders and look for alignment before writing a proposal.",
    points: [
      {
        title: "Know the source",
        body: "Foundations use philanthropic resources. Bilateral agencies represent one government; multilateral institutions bring together several countries.",
      },
      {
        title: "Look beyond the money",
        body: "Compare the funder’s purpose, geography and way of working with your mission. The largest grant is not always the best fit.",
      },
      {
        title: "Check before you commit",
        body: "Read the official call for thematic priorities, mandatory eligibility, funding limits and deadlines. An appealing theme alone is not enough.",
      },
    ],
    example:
      "Fictional example: a local education NGO finds a corporate foundation supporting school access in its district. It checks the call’s registration and budget rules before preparing an application.",
    takeaway:
      "Map the funder, check alignment, then verify the call’s rules before investing in a proposal.",
    questions: [
      {
        id: "l1",
        type: "choice",
        title: "Who is a bilateral funder?",
        context:
          "A training exercise lists three fictional funders. Which one represents a single government?",
        options: [
          {
            id: "foundation",
            text: "A family foundation using its own endowment",
            feedback:
              "A family foundation is philanthropic. Look for a single government’s development agency.",
          },
          {
            id: "bilateral",
            text: "One country’s international development agency",
            feedback: "",
          },
          {
            id: "multi",
            text: "A development institution owned by several countries",
            feedback:
              "An institution owned by several countries is multilateral.",
          },
        ],
        answer: "bilateral",
        explanation:
          "Bilateral development funding comes from one government. Multilateral institutions bring together several governments.",
      },
      {
        id: "l2",
        type: "match",
        title: "Match each funder to its source.",
        context:
          "Select one source for each funder type. All three sources must be matched.",
        pairs: [
          { id: "foundation", text: "Philanthropic foundation" },
          { id: "corporate", text: "Corporate foundation" },
          { id: "multilateral", text: "Multilateral institution" },
        ],
        targets: [
          { id: "countries", text: "Several member countries" },
          { id: "giving", text: "Private charitable resources" },
          { id: "company", text: "A company’s giving programme" },
        ],
        answer: {
          foundation: "giving",
          corporate: "company",
          multilateral: "countries",
        },
        explanation:
          "Foundations use charitable resources, corporate foundations are linked to a company, and multilateral institutions involve several countries.",
      },
      {
        id: "l3",
        type: "choice",
        title: "Which opportunity should you investigate first?",
        context:
          "Fictional scenario: your NGO supports girls’ secondary education in Ghana. You can research one call today.",
        options: [
          {
            id: "large",
            text: "₦100 million for forestry projects in Nigeria",
            feedback:
              "A larger award does not compensate for a mismatch in theme and geography.",
          },
          {
            id: "fit",
            text: "School-retention grants for registered NGOs in Ghana",
            feedback: "",
          },
          {
            id: "vague",
            text: "An undated social-media post promising “funds for all”",
            feedback:
              "An undated post is not a reliable call. Prioritise a relevant opportunity with verifiable criteria.",
          },
        ],
        answer: "fit",
        explanation:
          "School retention in Ghana aligns with both the NGO’s work and location. Investigate mandatory rules before deciding to apply.",
      },
      {
        id: "l4",
        type: "eligibility",
        title: "Does this NGO meet the location rule?",
        context:
          "Fictional call: applicants must be registered in Kenya. A registered Ugandan NGO works across East Africa but has no Kenyan registration. Consider only the stated location rule.",
        options: [
          {
            id: "yes",
            text: "Yes — regional work is sufficient",
            feedback:
              "The call explicitly requires Kenyan registration; regional activity does not replace it.",
          },
          {
            id: "no",
            text: "No — the required Kenyan registration is missing",
            feedback: "",
          },
        ],
        answer: "no",
        explanation:
          "Mandatory eligibility is a gate. A strong project or regional experience cannot replace a required registration.",
      },
      {
        id: "l5",
        type: "choice",
        title: "What belongs in a useful funding map?",
        context:
          "Your team wants a shortlist it can act on, rather than a long list of names.",
        options: [
          {
            id: "names",
            text: "Funder names and award sizes only",
            feedback:
              "Names and amounts do not tell you whether an opportunity is suitable or actionable.",
          },
          {
            id: "map",
            text: "Priorities, geography, eligibility, grant range and next deadline",
            feedback: "",
          },
          {
            id: "promise",
            text: "A ranking of which donors will definitely fund you",
            feedback: "No map can guarantee a funding decision.",
          },
        ],
        answer: "map",
        explanation:
          "An actionable map combines alignment, mandatory requirements, funding range and timing. It supports decisions without predicting funding success.",
      },
    ],
  },
  {
    id: "readiness",
    title: "Grant Readiness Lab",
    subtitle: "Build a stronger starting point.",
    category: "GET GRANT-READY",
    minutes: 7,
    intro:
      "Readiness is about your organisation’s systems as well as its project idea. Find the gaps you can address before an opportunity opens.",
    points: [
      {
        title: "Separate the gates from the craft",
        body: "Registration and other mandatory conditions determine eligibility. Evidence, project logic and clear writing determine technical quality. Check them separately.",
      },
      {
        title: "Look inward and outward",
        body: "In a SWOT analysis, strengths and weaknesses are internal; opportunities and threats are external.",
      },
      {
        title: "Turn gaps into actions",
        body: "Check governance, finance, safeguarding and evidence. Assign an owner and a next step for each gap. A checklist is a learning tool, not a certification.",
      },
    ],
    example:
      "Fictional example: a youth NGO has a strong project team but no current financial records. It assigns its finance lead to reconcile the accounts before the next call, rather than hiding the gap in polished writing.",
    takeaway:
      "Make readiness practical: identify each gap, assign an owner and set a next step.",
    questions: [
      {
        id: "r1",
        type: "eligibility",
        title: "Can a strong proposal replace a required document?",
        context:
          "Fictional call: a valid NGO registration certificate must be submitted by the deadline. An unregistered group has an excellent project design and no certificate.",
        options: [
          {
            id: "yes",
            text: "Yes — technical quality overrides registration",
            feedback:
              "Technical quality and mandatory eligibility are separate. A proposal cannot override this explicit rule.",
          },
          {
            id: "no",
            text: "No — the mandatory registration rule is not met",
            feedback: "",
          },
        ],
        answer: "no",
        explanation:
          "The applicant does not meet this mandatory condition. It can prepare for future calls but should not treat a high learning score as eligibility.",
      },
      {
        id: "r2",
        type: "match",
        title: "Sort the SWOT findings.",
        context:
          "Match each fictional NGO finding to its SWOT category. Strengths and weaknesses are internal; opportunities are external.",
        pairs: [
          { id: "team", text: "Experienced programme team" },
          { id: "records", text: "Incomplete financial records" },
          { id: "call", text: "A new, relevant external funding call" },
        ],
        targets: [
          { id: "weakness", text: "Weakness" },
          { id: "opportunity", text: "Opportunity" },
          { id: "strength", text: "Strength" },
        ],
        answer: { team: "strength", records: "weakness", call: "opportunity" },
        explanation:
          "The team is an internal strength, incomplete records are an internal weakness, and a relevant external call is an opportunity.",
      },
      {
        id: "r3",
        type: "choice",
        title: "Which action improves financial readiness?",
        context:
          "A fictional NGO discovers that its accounts have not been reconciled for six months.",
        options: [
          {
            id: "design",
            text: "Redesign the proposal cover to look more credible",
            feedback: "Presentation cannot resolve missing financial controls.",
          },
          {
            id: "fix",
            text: "Assign the finance lead to reconcile records and schedule a review",
            feedback: "",
          },
          {
            id: "omit",
            text: "Omit the issue from the internal readiness review",
            feedback:
              "The readiness review should surface gaps so the team can address them.",
          },
        ],
        answer: "fix",
        explanation:
          "A named owner, a concrete task and a review point turn a weakness into an actionable improvement.",
      },
      {
        id: "r4",
        type: "choice",
        title: "Which question checks relevance?",
        context:
          "For this exercise, relevance means how well an intervention responds to people’s needs and priorities.",
        options: [
          {
            id: "relevance",
            text: "Does the project address priorities identified by the community?",
            feedback: "",
          },
          {
            id: "cost",
            text: "Were activities delivered at a reasonable cost?",
            feedback:
              "This question concerns efficiency. Relevance concerns needs and priorities.",
          },
          {
            id: "lasting",
            text: "Will benefits continue after the grant ends?",
            feedback:
              "This question concerns sustainability. Relevance concerns needs and priorities.",
          },
        ],
        answer: "relevance",
        explanation:
          "Community needs and priorities are central to relevance. Cost efficiency and sustainability are different design questions.",
      },
      {
        id: "r5",
        type: "choice",
        title: "What is the most useful readiness next step?",
        context:
          "A fictional NGO has no safeguarding policy. A forthcoming call requires an approved policy at submission.",
        options: [
          {
            id: "later",
            text: "Promise to think about it after receiving funding",
            feedback:
              "The call requires an approved policy at submission, so a later promise does not meet the rule.",
          },
          {
            id: "copy",
            text: "Copy another organisation’s policy without internal review",
            feedback:
              "A policy needs to fit the organisation and be approved and understood, rather than copied without review.",
          },
          {
            id: "action",
            text: "Assign a lead to draft, review, approve and brief staff before submission",
            feedback: "",
          },
        ],
        answer: "action",
        explanation:
          "An owned action plan helps close the gap. Eligibility must still be checked at submission; planning alone does not mean the requirement is met.",
      },
    ],
  },
  {
    id: "detective",
    title: "Donor Detective",
    subtitle: "Find fit. Follow the evidence.",
    category: "FIND YOUR FIT",
    minutes: 7,
    intro:
      "A promising donor fits your work and your organisation. Use a simple evidence trail to decide which opportunities deserve your time.",
    points: [
      {
        title: "Check every mandatory rule",
        body: "Start with theme, country, registration age and funding ceiling. Passing one rule does not cancel failure on another.",
      },
      {
        title: "Compare like for like",
        body: "Use a donor matrix to capture the same criteria for every call. Record what is known, unknown and needs verification.",
      },
      {
        title: "Prioritise, then build a relationship",
        body: "Research a suitable donor’s process and guidance. Keep a pipeline with the next action; never assume a good fit guarantees funding.",
      },
    ],
    example:
      "Fictional example: a Nigerian NGO seeks ₦8 million for water and sanitation. A larger forestry fund is less suitable than a smaller water fund whose mandatory rules the NGO meets.",
    takeaway:
      "The best prospect fits the theme, geography, amount and mandatory eligibility rules together.",
    questions: [
      {
        id: "d1",
        type: "choice",
        title: "Which donor is the best fit?",
        context: donorScenario,
        options: [
          {
            id: "a",
            text: "Donor A · GreenRoots Fund",
            feedback:
              "GreenRoots has a suitable ceiling and registration requirement, but funds forestry. This project is water and sanitation.",
          },
          { id: "b", text: "Donor B · ClearWater Foundation", feedback: "" },
          {
            id: "c",
            text: "Donor C · Horizon Community Fund",
            feedback:
              "Horizon requires five years of registration. This NGO has only two.",
          },
        ],
        answer: "b",
        explanation:
          "B fits all supplied criteria: water and sanitation in Nigeria, a ₦12 million ceiling and at least two years of registration. A has the wrong theme. C’s five-year registration rule is not met. No separate duration restriction is supplied.",
      },
      {
        id: "d2",
        type: "eligibility",
        title: "Does the NGO meet Horizon’s registration rule?",
        context:
          donorScenario +
          " Fictional Horizon Community Fund requires at least five years of registration. Consider only registration age.",
        options: [
          {
            id: "yes",
            text: "Yes — the project fits the donor’s theme",
            feedback:
              "Thematic fit does not override the five-year registration rule.",
          },
          {
            id: "no",
            text: "No — two years is below the five-year minimum",
            feedback: "",
          },
        ],
        answer: "no",
        explanation:
          "The NGO has two years of registration and the mandatory minimum is five. Technical quality cannot make up the three-year gap.",
      },
      {
        id: "d3",
        type: "match",
        title: "Match each donor to the finding.",
        context:
          "Use the fictional donor profiles and the NGO’s two-year registration, Nigerian location and ₦8 million water and sanitation project.",
        pairs: [
          { id: "a", text: "GreenRoots Fund" },
          { id: "b", text: "ClearWater Foundation" },
          { id: "c", text: "Horizon Community Fund" },
        ],
        targets: [
          { id: "age", text: "Registration requirement not met" },
          { id: "fit", text: "Best fit on supplied criteria" },
          { id: "theme", text: "Wrong thematic focus" },
        ],
        answer: { a: "theme", b: "fit", c: "age" },
        explanation:
          "GreenRoots funds forestry. ClearWater meets the stated criteria. Horizon’s minimum registration age is five years.",
      },
      {
        id: "d4",
        type: "choice",
        title: "Does the budget fit ClearWater’s ceiling?",
        context:
          "Fictional ClearWater Foundation offers up to ₦12 million. The NGO requests ₦8 million. No minimum award or match-funding rule is supplied.",
        options: [
          {
            id: "yes",
            text: "Yes — ₦8 million is within the stated maximum",
            feedback: "",
          },
          {
            id: "more",
            text: "No — the NGO must request exactly ₦12 million",
            feedback: "“Up to” is a maximum, not a required request amount.",
          },
          {
            id: "guarantee",
            text: "Yes — this guarantees the NGO will receive funding",
            feedback:
              "Meeting the funding ceiling does not guarantee an award.",
          },
        ],
        answer: "yes",
        explanation:
          "₦8 million is below the ₦12 million maximum. This establishes budget fit against the supplied rule, not a prediction of funding.",
      },
      {
        id: "d5",
        type: "choice",
        title: "What should the team do next?",
        context:
          "ClearWater is the best fit in this fictional exercise. In a real search, a shortlist is only the start.",
        options: [
          {
            id: "verify",
            text: "Verify the current official call, full requirements and deadline",
            feedback: "",
          },
          {
            id: "assume",
            text: "Submit immediately using only this training summary",
            feedback:
              "Training examples are fictional and incomplete for real applications. Always check the official call.",
          },
          {
            id: "guarantee",
            text: "Tell the board the funding is secured",
            feedback:
              "Fit is not an award. A donor still needs to review the application and make a decision.",
          },
        ],
        answer: "verify",
        explanation:
          "Verify primary sources and the complete current call before committing resources. A donor matrix supports judgement; it does not replace due diligence.",
      },
    ],
  },
  {
    id: "concept",
    title: "Concept Note Challenge",
    subtitle: "Turn an idea into a clear case.",
    category: "BUILD YOUR PROPOSAL",
  },
  {
    id: "design",
    title: "Project Design and Theory of Change",
    subtitle: "Connect activities to lasting change.",
    category: "BUILD YOUR PROPOSAL",
  },
  {
    id: "budget",
    title: "Budget Master and Compliance",
    subtitle: "Make the numbers tell the story.",
    category: "BUILD YOUR PROPOSAL",
  },
  {
    id: "resource",
    title: "Resource Mobilisation Arena",
    subtitle: "Build a broader funding mix.",
    category: "GROW YOUR REACH",
  },
  {
    id: "engagement",
    title: "Donor Engagement and Partnership Pitch",
    subtitle: "Build relationships with purpose.",
    category: "GROW YOUR REACH",
  },
  {
    id: "quality",
    title: "Proposal Quality Assurance Lab",
    subtitle: "Review, refine and strengthen.",
    category: "BRING IT TOGETHER",
  },
  {
    id: "championship",
    title: "Grant Funding Championship",
    subtitle: "Put your learning into practice.",
    category: "BRING IT TOGETHER",
  },
];
export const readinessItems = [
  {
    id: "registration",
    title: "Registration and governance",
    detail:
      "We can locate current registration documents and an approved governance structure.",
    action:
      "Assign an owner to gather current registration and governance documents.",
  },
  {
    id: "finance",
    title: "Financial records and controls",
    detail:
      "We have current financial records and a clear approval process for spending.",
    action:
      "Ask the finance lead to reconcile records and document spending approvals.",
  },
  {
    id: "safeguarding",
    title: "Safeguarding and policies",
    detail:
      "Our team can locate and explain approved safeguarding and relevant operating policies.",
    action:
      "Review policy gaps with a responsible lead and plan approval and staff briefing.",
  },
  {
    id: "evidence",
    title: "Evidence and project focus",
    detail:
      "We can explain the community need, our evidence and the change we want to achieve.",
    action:
      "Gather community evidence and agree the project’s intended outcomes.",
  },
  {
    id: "capacity",
    title: "Delivery capacity",
    detail:
      "We have identified the people, responsibilities and time needed to deliver the project.",
    action:
      "Map team responsibilities, skills gaps and realistic delivery time.",
  },
];
export const REVIEW_NOTICE =
  "Sample learning content · Pending BeyondAid curriculum review";
