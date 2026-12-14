// Alternate History Laboratory — every scenario is explicitly HYPOTHETICAL.
// No scenario is a real event; each is anchored in a documented turning point
// and clearly labelled as speculation.
import { esc } from './shared';

export interface AltScenario {
  id: string;
  title: string;
  turningPoint: string;
  divergenceYear: number;
  realOutcome: string;
  premise: string;
  plausibleBranches: string[];
  historicalConstraints: string[];
  uncertainty: string;
}

export const ALT_SCENARIOS: AltScenario[] = [
  {
    id: 'alt-kalinga',
    title: 'What if Ashoka had not turned to Dhamma after Kalinga?',
    turningPoint: 'The Kalinga War (c. 261 BCE)',
    divergenceYear: -261,
    realOutcome: 'Ashoka, appalled by the carnage, embraced Buddhism and propagated Dhamma through edicts across the subcontinent.',
    premise: 'Suppose the Mauryan court had treated Kalinga as just another conquest, with no turn to pacifism.',
    plausibleBranches: [
      'Continued military expansion into the far south and Kalinga’s hinterland',
      'A more militarised Mauryan state with less ideological soft power',
      'A different transmission of Buddhism beyond the Mauryan frontier',
    ],
    historicalConstraints: [
      'Edict XIII records Ashoka’s remorse as a genuine policy shift, not merely rhetoric',
      'Mauryan administration already relied on both force and dhamma-vijaya',
    ],
    uncertainty: 'The counterfactual cannot be tested; edicts and Buddhist traditions are our only evidence of this shift.',
  },
  {
    id: 'alt-harsha',
    title: 'What if Harshavardhana had won decisively in the Deccan?',
    turningPoint: 'Harsha’s clash with Pulakeshin II on the Narmada (c. 618–619 CE)',
    divergenceYear: 618,
    realOutcome: 'Pulakeshin II checked Harsha’s advance; north and south remained politically distinct.',
    premise: 'Suppose Harsha had crossed the Narmada and established lasting northern control over the Deccan.',
    plausibleBranches: [
      'A larger north Indian empire centred on Kannauj',
      'Different patronage patterns for Buddhism and Jainism in the Deccan',
      'Earlier north–south political integration',
    ],
    historicalConstraints: [
      'The Aihole inscription of Pulakeshin II records his success against Harsha',
      'Regional identities in the Deccan were already strong',
    ],
    uncertainty: 'Harsha’s campaigns are imperfectly documented; the Narmada outcome is inferred from inscriptions.',
  },
  {
    id: 'alt-tarain',
    title: 'What if Prithviraj Chauhan had won at Tarain in 1192?',
    turningPoint: 'Second Battle of Tarain (1192 CE)',
    divergenceYear: 1192,
    realOutcome: 'Muhammad Ghori defeated Prithviraj Chauhan, opening the way for the Delhi Sultanate.',
    premise: 'Suppose the Rajput confederacy had decisively repelled Ghori’s army.',
    plausibleBranches: [
      'Delayed or altered Turkish expansion into north India',
      'Stronger Rajput regional kingdoms in the Ganga–Yamuna doab',
      'A different trajectory for Indo-Islamic architecture and administration',
    ],
    historicalConstraints: [
      'Ghori returned with a larger, better-organised army in 1192',
      'Political fragmentation among north Indian rulers limited unity',
    ],
    uncertainty: 'The battle’s details survive mainly through later Persian chronicles; numbers are unreliable.',
  },
  {
    id: 'alt-vijayanagara',
    title: 'What if Vijayanagara had not fallen at Talikota (1565)?',
    turningPoint: 'Battle of Talikota (1565 CE)',
    divergenceYear: 1565,
    realOutcome: 'The Deccan sultanates defeated Vijayanagara; its capital was sacked and the empire declined.',
    premise: 'Suppose the alliance of Deccan sultanates had broken apart before the battle.',
    plausibleBranches: [
      'A continuing Vijayanagara empire in the south',
      'A different balance of power against the Mughals in the Deccan',
      'A longer period of south Indian architectural patronage at Hampi',
    ],
    historicalConstraints: [
      'Internal succession disputes had already weakened Vijayanagara',
      'The Deccan sultanates repeatedly allied against a common rival',
    ],
    uncertainty: 'Accounts of the battle differ sharply between traditions; the fall’s causes remain debated.',
  },
  {
    id: 'alt-plassey',
    title: 'What if the British had lost at Plassey (1757)?',
    turningPoint: 'Battle of Plassey (1757)',
    divergenceYear: 1757,
    realOutcome: 'The East India Company’s victory secured control of Bengal’s revenues and began British dominance.',
    premise: 'Suppose Siraj-ud-Daulah’s forces had prevailed and the Company been expelled from Bengal.',
    plausibleBranches: [
      'Continued Mughal successor states in Bengal',
      'French influence in eastern India',
      'A slower or different path to British paramountcy',
    ],
    historicalConstraints: [
      'Company naval and financial strength was growing',
      'Earlier Company victories had already established a military foothold in Bengal',
    ],
    uncertainty: 'The battle was decided largely by defections and diplomacy; historians debate how decisive it was in isolation.',
  },
  {
    id: 'alt-1857',
    title: 'What if the Revolt of 1857 had succeeded in Delhi and the north?',
    turningPoint: 'The Indian Rebellion of 1857',
    divergenceYear: 1857,
    realOutcome: 'The revolt failed; the East India Company’s rule ended and the Crown took over in 1858.',
    premise: 'Suppose rebel forces had held Delhi and coordinated across regions.',
    plausibleBranches: [
      'A restored Mughal or new indigenous authority in north India',
      'Delayed or altered colonial reforms',
      'A different path to later nationalist organisation',
    ],
    historicalConstraints: [
      'The rebels lacked unified command, modern communications and finance',
      'Punjab, Bengal and the south largely stayed loyal to the British',
    ],
    uncertainty: 'The revolt was regionally uneven; its counterfactual outcomes are speculative by nature.',
  },
  {
    id: 'alt-bengal-partition',
    title: 'What if Bengal had not been partitioned in 1947?',
    turningPoint: 'Partition of India (1947)',
    divergenceYear: 1947,
    realOutcome: 'Bengal and Punjab were partitioned; East Bengal became East Pakistan, later Bangladesh.',
    premise: 'Suppose a united Bengal had remained within the Indian Union or as an independent entity.',
    plausibleBranches: [
      'A united Bengal as a single province or state',
      'Different patterns of migration and cultural exchange',
      'A different geopolitics of the eastern subcontinent',
    ],
    historicalConstraints: [
      'The Cabinet Mission Plan and partition negotiations had limited room for a united Bengal',
      'Communal violence and political mobilisation in 1946–47 were intense',
    ],
    uncertainty: 'This is a deeply sensitive counterfactual; no outcome is knowable and many lives were affected.',
  },
];

export function renderAltHistory(container: HTMLElement) {
  container.innerHTML = `
    <div class="alt-banner" role="note">
      <strong>Hypothetical scenarios — not history.</strong>
      Each piece below explores a "what if" anchored in a documented turning point. None of the outcomes described are real events; they are clearly labelled speculation.
    </div>
    <div class="alt-list">
      ${ALT_SCENARIOS.map(
        (s) => `<article class="alt-card">
          <div class="alt-top"><span class="alt-tag">WHAT IF · HYPOTHETICAL</span><span class="alt-year">Divergence: ${esc(yearLabelNum(s.divergenceYear))}</span></div>
          <h4 class="rec-title">${esc(s.title)}</h4>
          <div class="rec-meta">Turning point: ${esc(s.turningPoint)}</div>
          <div class="alt-grid">
            <div><div class="intel-label">What actually happened</div><p>${esc(s.realOutcome)}</p></div>
            <div><div class="intel-label">The hypothetical premise</div><p>${esc(s.premise)}</p></div>
          </div>
          <div class="dossier-block"><h5>Plausible branches (speculative)</h5><ul>${s.plausibleBranches.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>
          <div class="dossier-block"><h5>Historical constraints</h5><ul>${s.historicalConstraints.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>
          <div class="uncertainty-note"><strong>Uncertainty:</strong> ${esc(s.uncertainty)}</div>
        </article>`
      ).join('')}
    </div>`;

  function yearLabelNum(y: number) {
    return y < 0 ? `${Math.abs(y)} BCE` : `${y} CE`;
  }
}
