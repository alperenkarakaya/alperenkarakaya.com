/**
 * Architecture diagrams for the case studies, as data. Rendered by components/case/Diagram.astro.
 *
 * Coordinates are in a fixed viewBox (WIDTH wide, `height` tall). Columns sit at x = 20, 260, 500,
 * 740 with 200-wide nodes. Every diagram also has `steps`: the same flow as plain text, shown under
 * the drawing so it is understandable without the SVG or its animation.
 *
 * Only facts from the repos and Alperen's own statements go in here. No invented components.
 */

export const WIDTH = 960;
export const NODE_W = 200;
export const NODE_H = 84;

export type NodeKind = 'io' | 'process' | 'agent' | 'store' | 'human';

export interface DiagramNode {
  id: string;
  kind: NodeKind;
  x: number;
  y: number;
  w?: number;
  h?: number;
  /** Main label, one string per line. */
  label: string[];
  /** Detail lines in mono, one string per line. */
  sub?: string[];
}

export interface DiagramEdge {
  from: string;
  to: string;
  /** h: right side to left side. v: bottom to top. Elbows are added when the ends don't line up. */
  route?: 'h' | 'v';
  /** Explicit polyline (overrides route). */
  points?: [number, number][];
  /** y of the horizontal run for a v-route elbow. */
  via?: number;
  /** Horizontal shift of both ends of a v-route (to draw two edges between the same nodes). */
  shift?: number;
  dashed?: boolean;
}

export interface DiagramText {
  x: number;
  y: number;
  text: string;
  anchor?: 'start' | 'end' | 'middle';
  kind?: 'lane' | 'note' | 'code';
}

export interface DiagramGroup {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

/**
 * Narrow-screen variant: the same nodes flowing top to bottom in full-width boxes. Consecutive items
 * in a section are joined by an arrow; `via` labels that arrow (for links that aren't simply "next").
 */
export interface VerticalItem {
  node: string;
  /** Text beside the incoming arrow, one string per line. Lines that look like code names (snake_case) are set in mono. */
  via?: string[];
  dashed?: boolean;
}
export interface VerticalSection {
  label?: string;
  /** Draw an arrow from the previous section's last node into this section's first. */
  continues?: boolean;
  items: VerticalItem[];
}

export interface Diagram {
  id: string;
  title: string;
  /** One-sentence description for assistive tech. */
  description: string;
  height: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  texts?: DiagramText[];
  groups?: DiagramGroup[];
  vertical: VerticalSection[];
  steps: string[];
}

const C = [20, 260, 500, 740] as const;

/* ------------------------------------------------------------------ KOBI */
const kobi: Diagram = {
  id: 'kobi',
  title: 'KOBI Assistant: agent flow',
  description:
    'Stock updates flow from Telegram, invoice photos or chat through Gemini and the backend into a stock ledger. A three-agent CrewAI crew reads the ledger through database tools and drafts supplier emails, which a manager approves before they are sent.',
  height: 430,
  nodes: [
    { id: 'in', kind: 'io', x: C[0], y: 36, label: ['Telegram message,', 'invoice photo or chat'] },
    {
      id: 'gemini',
      kind: 'process',
      x: C[1],
      y: 36,
      label: ['Gemini 2.5 Flash'],
      sub: ['product, quantity,', 'in or out'],
    },
    { id: 'api', kind: 'process', x: C[2], y: 36, label: ['FastAPI backend'], sub: ['matches the product'] },
    {
      id: 'ledger',
      kind: 'store',
      x: C[3],
      y: 36,
      label: ['Stock ledger'],
      sub: ['PostgreSQL,', 'append-only'],
    },
    { id: 'ask', kind: 'human', x: C[0], y: 194, label: ['Manager asks for', 'a supply analysis'] },
    {
      id: 'analyst',
      kind: 'agent',
      x: C[1],
      y: 194,
      label: ['Stock Analyst'],
      sub: ['7-day trend,', 'urgency score'],
    },
    {
      id: 'planner',
      kind: 'agent',
      x: C[2],
      y: 194,
      label: ['Supply Planner'],
      sub: ['order quantity', 'and why'],
    },
    {
      id: 'drafter',
      kind: 'agent',
      x: C[3],
      y: 194,
      label: ['Email Drafter'],
      sub: ['one email', 'per product'],
    },
    { id: 'review', kind: 'human', x: C[2], y: 336, label: ['Manager reviews,', 'edits, approves'] },
    { id: 'gmail', kind: 'io', x: C[3], y: 336, label: ['Gmail API'], sub: ['sent to the supplier'] },
  ],
  edges: [
    { from: 'in', to: 'gemini' },
    { from: 'gemini', to: 'api' },
    { from: 'api', to: 'ledger' },
    {
      from: 'ledger',
      to: 'drafter',
      route: 'v',
      dashed: true,
      points: [
        [840, 120],
        [840, 172],
      ],
    },
    { from: 'ask', to: 'analyst' },
    { from: 'analyst', to: 'planner' },
    { from: 'planner', to: 'drafter' },
    { from: 'drafter', to: 'review', route: 'v', via: 310 },
    { from: 'review', to: 'gmail' },
  ],
  groups: [{ x: 246, y: 172, w: 708, h: 120, label: 'CrewAI crew, runs in sequence' }],
  texts: [
    { x: 20, y: 24, text: '1. Update stock', kind: 'lane' },
    {
      x: 826,
      y: 150,
      text: 'tools: get_all_stock_status, get_consumption_rate, get_movement_history',
      anchor: 'end',
      kind: 'code',
    },
    { x: 20, y: 182, text: '2. Supply analysis', kind: 'lane' },
    { x: 20, y: 328, text: '3. Human in the loop', kind: 'lane' },
  ],
  vertical: [
    {
      label: '1. Update stock',
      items: [{ node: 'in' }, { node: 'gemini' }, { node: 'api' }, { node: 'ledger' }],
    },
    {
      label: '2. Supply analysis',
      items: [
        { node: 'ask' },
        {
          node: 'analyst',
          via: [
            'CrewAI crew, in sequence. The agents',
            'read the ledger with:',
            'get_all_stock_status',
            'get_consumption_rate',
            'get_movement_history',
          ],
        },
        { node: 'planner' },
        { node: 'drafter' },
      ],
    },
    { label: '3. Human in the loop', continues: true, items: [{ node: 'review' }, { node: 'gmail' }] },
  ],
  steps: [
    'A manager updates stock with a Telegram message, an invoice photo or the dashboard chat.',
    'Gemini 2.5 Flash reads the text or image and extracts the product, the quantity and whether stock came in or went out.',
    'The FastAPI backend matches the product and appends a movement to the stock ledger (PostgreSQL, append-only).',
    'When the manager asks for a supply analysis, a CrewAI crew runs in sequence. The agents read the ledger through three database tools: get_all_stock_status, get_consumption_rate and get_movement_history.',
    'The Stock Analyst scores each product’s urgency from its seven-day trend, the Supply Planner recommends an order quantity and explains it, and the Email Drafter writes one supplier email per product.',
    'Nothing is sent automatically. The manager reviews, edits and approves each draft, and only then does it go out through the Gmail API.',
  ],
};

/* ---------------------------------------------------------- Credit Score */
const creditScore: Diagram = {
  id: 'credit-score',
  title: 'Credit Score Capacity Analysis: pipeline',
  description:
    'Project-specific transaction data becomes nine behavioural features; models are compared, calibrated and explained before a production model is picked. The scoring API produces a capacity score that complements the classic score, writes an audit row, and feeds a dashboard together with RAG-based supporting metrics from customer documents.',
  height: 430,
  nodes: [
    {
      id: 'data',
      kind: 'store',
      x: C[0],
      y: 36,
      label: ['Transaction data'],
      sub: ['generated for', 'the project'],
    },
    { id: 'features', kind: 'process', x: C[1], y: 36, label: ['9 behavioural', 'features'] },
    {
      id: 'models',
      kind: 'process',
      x: C[2],
      y: 36,
      label: ['Model comparison'],
      sub: ['XGBoost, LightGBM,', 'scikit-learn'],
    },
    { id: 'checks', kind: 'process', x: C[3], y: 36, label: ['Calibration, SHAP,', 'circularity analysis'] },
    { id: 'prod', kind: 'process', x: C[0], y: 196, label: ['Production model'] },
    { id: 'api', kind: 'process', x: C[1], y: 196, label: ['Django REST API'], sub: ['one scoring run'] },
    {
      id: 'score',
      kind: 'agent',
      x: C[2],
      y: 196,
      label: ['Capacity score'],
      sub: ['complements the', 'classic score'],
    },
    {
      id: 'audit',
      kind: 'store',
      x: C[3],
      y: 196,
      label: ['Audit row'],
      sub: ['classic score', 'stored unchanged'],
    },
    { id: 'docs', kind: 'io', x: C[0], y: 336, label: ['Customer documents'] },
    {
      id: 'rag',
      kind: 'process',
      x: C[1],
      y: 336,
      label: ['RAG'],
      sub: ['supporting metrics', 'and visuals'],
    },
    { id: 'dash', kind: 'io', x: C[3], y: 336, label: ['React dashboard'] },
  ],
  edges: [
    { from: 'data', to: 'features' },
    { from: 'features', to: 'models' },
    { from: 'models', to: 'checks' },
    {
      from: 'checks',
      to: 'prod',
      points: [
        [840, 120],
        [840, 152],
        [120, 152],
        [120, 196],
      ],
    },
    { from: 'prod', to: 'api' },
    { from: 'api', to: 'score' },
    { from: 'score', to: 'audit' },
    { from: 'score', to: 'dash', route: 'v', via: 308 },
    { from: 'docs', to: 'rag' },
    { from: 'rag', to: 'dash' },
  ],
  texts: [
    { x: 20, y: 24, text: '1. Model development', kind: 'lane' },
    { x: 20, y: 186, text: '2. Scoring', kind: 'lane' },
    { x: 20, y: 326, text: '3. Customer documents', kind: 'lane' },
  ],
  vertical: [
    {
      label: '1. Model development',
      items: [{ node: 'data' }, { node: 'features' }, { node: 'models' }, { node: 'checks' }],
    },
    {
      label: '2. Scoring',
      continues: true,
      items: [{ node: 'prod' }, { node: 'api' }, { node: 'score' }, { node: 'audit' }],
    },
    {
      label: '3. Customer documents',
      items: [{ node: 'docs' }, { node: 'rag' }, { node: 'dash', via: ['shown with the capacity score'] }],
    },
  ],
  steps: [
    'We generated project-specific transaction data to build and test the system, instead of relying only on an existing dataset.',
    'Feature engineering turns each person’s transactions into nine behavioural features, such as income regularity, the expense-to-income ratio and the balance trend.',
    'Models are compared on their metrics (XGBoost, LightGBM, scikit-learn), then calibrated, explained with SHAP and checked with a circularity analysis before the production model is picked.',
    'The Django REST API runs the production model and returns a capacity score that complements the bank’s classic score and never overrides it.',
    'Every scoring run writes an immutable audit row that stores the classic score unchanged.',
    'Customer-provided documents go through RAG to produce supporting metrics and visuals, shown on the React dashboard next to the score.',
  ],
};

/* ------------------------------------------------------------ Thesis */
const aiText: Diagram = {
  id: 'ai-text-generator',
  title: 'AI Text Generator: two engines, one editor',
  description:
    'A training corpus feeds two engines: a 7-gram model built from word counts and a GPT-style Transformer trained on SentencePiece tokens. Both go through the same generation logic and serve live autocomplete in a Flask editor.',
  height: 344,
  nodes: [
    { id: 'corpus', kind: 'store', x: C[0], y: 130, label: ['Training corpus'] },
    { id: 'counts', kind: 'process', x: C[1], y: 20, label: ['Word counts'], sub: ['1- to 7-grams'] },
    {
      id: 'ngram',
      kind: 'agent',
      x: C[2],
      y: 20,
      label: ['7-gram engine'],
      sub: ['Stupid Backoff,', '5.2 ms inference'],
    },
    { id: 'bpe', kind: 'process', x: C[1], y: 240, label: ['SentencePiece BPE'], sub: ['8,000 tokens'] },
    {
      id: 'gpt',
      kind: 'agent',
      x: C[2],
      y: 240,
      label: ['GPT-style', 'Transformer'],
      sub: ['~13.8M parameters'],
    },
    {
      id: 'gen',
      kind: 'process',
      x: C[3],
      y: 130,
      label: ['Generation logic'],
      sub: ['hierarchical sampling,', 'temperature, penalties'],
    },
    { id: 'ui', kind: 'io', x: C[3], y: 250, label: ['Flask editor'], sub: ['ghost-text autocomplete'] },
  ],
  edges: [
    { from: 'corpus', to: 'counts' },
    { from: 'corpus', to: 'bpe' },
    { from: 'counts', to: 'ngram' },
    { from: 'bpe', to: 'gpt' },
    { from: 'ngram', to: 'gen' },
    { from: 'gpt', to: 'gen' },
    { from: 'gen', to: 'ui', route: 'v' },
  ],
  vertical: [
    { items: [{ node: 'corpus' }] },
    { label: 'Engine 1: N-gram', continues: true, items: [{ node: 'counts' }, { node: 'ngram' }] },
    {
      label: 'Engine 2: Transformer',
      items: [{ node: 'bpe', via: ['from the same corpus'] }, { node: 'gpt' }],
    },
    {
      label: 'Shared by both engines',
      continues: true,
      items: [{ node: 'gen', via: ['from either engine'] }, { node: 'ui' }],
    },
  ],
  steps: [
    'One training corpus feeds two engines.',
    'The N-gram engine counts word sequences of one to seven words and backs off to shorter contexts (Stupid Backoff). Its inference time is down to 5.2 ms.',
    'The Transformer engine tokenizes the corpus with SentencePiece BPE (8,000 tokens) and trains a GPT-style decoder of about 13.8M parameters.',
    'Both engines share generation logic written from scratch: hierarchical sampling, temperature control and dynamic repetition penalties.',
    'A Flask editor serves both, suggesting the next word as ghost text, with a dropdown to switch engines live.',
  ],
};

/* ------------------------------------------------- Partial discharge */
const pd: Diagram = {
  id: 'partial-discharge',
  title: 'Partial Discharge Detector: analysis flow',
  description:
    'A spectrum file is reduced to statistics, which Gemini turns into a verdict, a confidence score and an explanation. Results are stored in a learning database that feeds context back into later analyses, and a report and a chatbot sit on top.',
  height: 320,
  nodes: [
    { id: 'file', kind: 'io', x: C[0], y: 40, label: ['Spectrum file'], sub: ['.npy or .csv'] },
    {
      id: 'stats',
      kind: 'process',
      x: C[1],
      y: 40,
      label: ['Statistics'],
      sub: ['mean, std, peak,', 'range, median, jumps'],
    },
    {
      id: 'gemini',
      kind: 'agent',
      x: C[2],
      y: 40,
      label: ['Gemini'],
      sub: ['verdict, confidence,', 'explanation'],
    },
    {
      id: 'report',
      kind: 'io',
      x: C[3],
      y: 40,
      label: ['Report'],
      sub: ['plots, reliability,', 'CSV export'],
    },
    {
      id: 'memory',
      kind: 'store',
      x: C[2],
      y: 196,
      label: ['Learning database'],
      sub: ['past results,', 'accuracy'],
    },
    { id: 'chat', kind: 'human', x: C[3], y: 196, label: ['Chatbot'], sub: ['ask about any result'] },
  ],
  edges: [
    { from: 'file', to: 'stats' },
    { from: 'stats', to: 'gemini' },
    { from: 'gemini', to: 'report' },
    { from: 'gemini', to: 'memory', route: 'v', shift: -30 },
    {
      from: 'memory',
      to: 'gemini',
      route: 'v',
      shift: 30,
      dashed: true,
      points: [
        [630, 196],
        [630, 124],
      ],
    },
    { from: 'report', to: 'chat', route: 'v' },
  ],
  texts: [
    { x: 562, y: 164, text: 'store', anchor: 'end', kind: 'note' },
    { x: 638, y: 164, text: 'context', kind: 'note' },
    { x: 20, y: 300, text: 'Runs on Hugging Face Spaces, with a Gradio interface.', kind: 'note' },
  ],
  vertical: [
    {
      items: [
        { node: 'file' },
        { node: 'stats' },
        { node: 'gemini' },
        { node: 'memory', via: ['store; past results go back', 'to Gemini as context'], dashed: true },
      ],
    },
    { label: 'Output', items: [{ node: 'report', via: ['from Gemini'] }, { node: 'chat' }] },
  ],
  steps: [
    'You upload a partial discharge spectrum as a .npy or .csv file.',
    'The app computes statistics: mean, standard deviation, peak, range and median, and counts sudden jumps.',
    'Gemini receives the statistics and returns a verdict (PD or no PD), a confidence score and an explanation.',
    'Every result goes into a learning database. Later analyses get a summary of past results as context, and labelled files let the app track how often it was right.',
    'The report shows plots, a reliability score and a CSV export, and a chatbot answers questions about any result.',
    'It runs on Hugging Face Spaces with a Gradio interface.',
  ],
};

/* --------------------------------------------------- Campaign planner */
const campaign: Diagram = {
  id: 'campaign-planner',
  title: 'Marketing Campaign Planner: scoring flow',
  description:
    'A creator roster is measured through the YouTube Data API and scored deterministically. Gemini may adjust scores only within bounds, and a campaign layer combines the scores with a brand, campaign and budget to recommend creators.',
  height: 320,
  nodes: [
    { id: 'roster', kind: 'store', x: C[0], y: 40, label: ['Creator roster'] },
    {
      id: 'yt',
      kind: 'io',
      x: C[1],
      y: 40,
      label: ['YouTube Data API'],
      sub: ['views, engagement,', 'cadence, sponsorships'],
    },
    {
      id: 'scores',
      kind: 'process',
      x: C[2],
      y: 40,
      label: ['Deterministic scores'],
      sub: ['audience trust,', 'maturity, tier'],
    },
    {
      id: 'gemini',
      kind: 'agent',
      x: C[3],
      y: 40,
      label: ['Gemini'],
      sub: ['adjusts within bounds,', 'records why'],
    },
    { id: 'brief', kind: 'human', x: C[1], y: 196, label: ['Brand, campaign,', 'budget'] },
    {
      id: 'campaign',
      kind: 'process',
      x: C[2],
      y: 196,
      label: ['Campaign layer'],
      sub: ['ROI-based audience', 'segmentation'],
    },
    { id: 'recs', kind: 'io', x: C[3], y: 196, label: ['Creator', 'recommendations'] },
  ],
  edges: [
    { from: 'roster', to: 'yt' },
    { from: 'yt', to: 'scores' },
    { from: 'scores', to: 'gemini' },
    { from: 'gemini', to: 'campaign', route: 'v', via: 160 },
    { from: 'brief', to: 'campaign' },
    { from: 'campaign', to: 'recs' },
  ],
  texts: [
    {
      x: 20,
      y: 304,
      text: 'Missing data lowers confidence. It never becomes a made-up number.',
      kind: 'note',
    },
  ],
  vertical: [
    { label: 'Scoring', items: [{ node: 'roster' }, { node: 'yt' }, { node: 'scores' }, { node: 'gemini' }] },
    {
      label: 'Campaign',
      items: [{ node: 'brief' }, { node: 'campaign', via: ['with the adjusted scores'] }, { node: 'recs' }],
    },
  ],
  steps: [
    'It starts from a curated roster of YouTube creators.',
    'The YouTube Data API supplies measured signals: views, engagement, upload cadence, sponsorships and reply rate.',
    'Deterministic scoring rates audience trust, labels sponsorship maturity and sorts creators into tiers.',
    'Gemini may adjust a score only within fixed bounds, and it has to record why.',
    'A campaign layer combines the scores with a brand, campaign and budget, and segments audiences by estimated return on investment instead of follower counts.',
    'The output is a list of recommended creators. Missing data lowers confidence; it never becomes a made-up number.',
  ],
};

export const DIAGRAMS: Record<string, Diagram> = {
  kobi,
  'credit-score': creditScore,
  'ai-text-generator': aiText,
  'partial-discharge': pd,
  'campaign-planner': campaign,
};
