// Legacy module: services/wikipedia
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
const WAPI="https://en.wikipedia.org/w/api.php";

const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];

const BLOCK=/\b(TV series|television series|serial|soap opera|\bfilm\b|web series|drama series|Indian television|Colors TV|Star Plus|Zee TV|Sony TV|season \d|episode|fictional character|anime|manga|comic book)\b/i;

const HIST_BOOST=/\b(emperor|king|queen|empress|empire|battle|war|dynasty|maharaja|sultan|treaty|movement|independence|revolt|civilization|republic|governance|ruler|reign|kingdom|general|conquest|rebellion|freedom fighter|statesman|philosopher|mathematician|poet|architect|temple|fort|fortress|mausoleum|tomb|palace|minar|minaret|stupa|monastery|monument|citadel|gopuram|step.?well|baori|gateway|shrine|sanctuary|gurudwara|mosque|cenotaph|chhatri|haveli|world heritage|architecture|carving|dome|UNESCO)\b/i;

export { BLOCK, HIST_BOOST, MONTHS, WAPI };
