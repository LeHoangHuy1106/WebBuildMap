(function () {
 'use strict';
 const config = window.ECON_CONFIG;
 const key = 'khoi-nghiep-simulator-config-v1';
 const fields = [
  'gameDayRealMinutes','phaseRealSeconds','npcNames','npcCapitalsBD','npcInitialLoansBD',
  'startMode','startingPopulation','gameSeed','landBaseVNDPerM2ByLevel','landScarcityStartPercent',
  'landLocalScarcityRadius','landLocalScarcityMaxPremiumRatio',
  'botInitialLandBudgetRatio','botInitialLandMaxPlots','botLandInvestmentChancePerReview',
  'botLandMaxPlotsPerReview','botVacantShareBuildPriority','botVacantShareStopBuying',
  'botDevelopmentMaxBuildsPerReview','bankMonthlyInterestRatio','bankUnsecuredMonthlyInterestRatio',
  'governmentUpgradeEveryGameDays','consumerBudgetBDPerResidentPerGameDay'
 ];
 function apply(settings) {
  if (settings) {
   for (const field of fields) {
    if (settings[field] != null) config[field] = settings[field];
   }
   for (const sector of config.sectors) {
    const demand = settings.sectorDemand?.[sector.id];
    if (Number.isFinite(demand)) sector.dailyOrdersPerResident = demand;
   }
  }
  config.phasesPerGameDay = config.gameDayRealMinutes * 60 / config.phaseRealSeconds;
  config.gameHoursPerDay = config.gameDayRealMinutes / 60;
  config.populationGrowthDivisor = 1440 / config.gameDayRealMinutes;
  for (const sector of config.sectors) sector.demandPctPerPhase = (sector.dailyOrdersPerResident || 0) / config.phasesPerGameDay;
 }
 const storage = () => window.wmPlayStorage ?? window.localStorage;
 let saved;
 try { saved = JSON.parse(storage().getItem(key)); } catch { saved = null; }
 apply(saved);
 window.publishGameSimulatorConfig = options => {
  const next = Object.fromEntries(fields.map(field => [field,config[field]]));
  Object.assign(next, {
   npcNames:options.npcNames,npcCapitalsBD:options.npcCapitalsBD,npcInitialLoansBD:options.npcInitialLoansBD,
   startMode:options.startMode,startingPopulation:options.population,gameSeed:options.seed,
   sectorDemand:Object.fromEntries(config.sectors.map(sector=>[sector.id,sector.dailyOrdersPerResident]))
  });
  storage().setItem(key,JSON.stringify(next));
 };
})();
