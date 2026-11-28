/* NPC Economy Simulator v38. 50 ngành dự thảo; giá và năng suất trong bản mô phỏng chỉ để kiểm thử. */
window.ECON_CONFIG = {
  "version": "69.0.0",
  "historyLimit": 100,
  "npcInitialLoansBD": Array(300).fill(50000),
  "bankMonthGameDays": 30,
  "bankRepaymentGameDays": 10,
  "bankLoanTermGameDays": 300,
  "bankMonthlyInterestRatio": 0.10,
  "bankStartupMonthlyInterestRatio": 0.05,
  "bankUnsecuredMonthlyInterestRatio": 0.05,
  "bankUnsecuredLifetimeLimitBD": 300000,
  "bankMonthlyPrincipalRatio": 0.05,
  "bankMaxCollateralLoanRatio": 0.35,
  "bankNpcBorrowChancePerReview": 0.22,
  "botVoluntaryRepaymentEnabled": true,
  "botExpansionCashBoostPerDoubling": 0.10,
  "botExpansionChanceCap": 0.82,
  "botExpansionMaxPurchasesPerReview": 4,
  "botExpansionMinCashReserveBD": 1000,
  "botLandInvestmentChancePerReview": 0.07,
  "botInitialLandBudgetRatio": 0.03,
  "botInitialLandMaxPlots": 1,
  "botLandMaxPlotsPerReview": 1,
  "botLandBudgetFractionPerReview": 0.04,
  "botLandBuyCivilChance": 0.78,
  "botLandHoldBuildChancePerReview": 0.94,
  "botVacantShareBuildPriority": 0.08,
  "botVacantShareStopBuying": 0.16,
  "botDevelopmentMaxBuildsPerReview": 4,
  "botDevelopmentReserveFloorBD": 1500,
  "botDevelopmentGroupWeights": {"retail": 5.0, "food": 4.8, "service": 4.4, "industry": 4.0, "realestate": 7.2, "agriculture": 1.0},
  "botKindTargetShares": {"retail": 0.19, "food": 0.16, "service": 0.16, "industry": 0.10, "realestate": 0.20, "agriculture": 0.19},
  "botKindSharePenaltyScale": 4.0,
  "npcFactoryTargetCivilShare": 0.12,
  "npcFactoryMaxCivilShare": 0.15,
  "npcExpansionCarryUnusedUpgrade": true,
  "npcMaxListingAcquisitionsPerDay": 6,
  "botKindShareBoostCap": 0.45,
  "botLandResaleChancePerReview": 0.02,
  "botPropertyTradingLicenseChancePerReview": 0.0,
  "botLandResaleMaxActiveListings": 4,
  "botLandPortfolioMaxLots": 4000,
  "botLandResaleAskMinFactor": 0.96,
  "botLandResaleAskMaxFactor": 1.12,
  "botPropertyFinanceOnShortfall": true,
  "bankNpcCashRatioTrigger": 0.32,
  "bankNpcBorrowFractionOfLimit": 0.70,
  "startMode": "cash",
  "fxVNDPerBD": 26000,
  "phasesPerGameDay": 960, // Derived: gameDayRealMinutes * 60 / phaseRealSeconds
  "marketDemandMode": "per_day",
  "phaseRealSeconds": 15,
  "gameDayRealMinutes": 240, // Default 4 real hours; Config can use 60 minutes (1 hour)
  "gameHoursPerDay": 4,
  "npcCount": 300,
  "userStartingCashBD": 100000,
  "startingPopulation": 10000,
  "businessReviewEveryDays": 3,
  "landGrid": {
    "width": 40,
    "height": 40,
    "mix": {
      "road": 20,
      "river": 5,
      "civil": 43,
      "agriculture": 25,
      "free": 4,
      "admin": 3
    }
  },
  "landTileAreaM2": 100,
  "landBaseVNDPerM2ByLevel": [
    1300000,
    1430000,
    1560000,
    1690000,
    1820000
  ],
  "landScarcityStartPercent": 70,
  "landLocalScarcityRadius": 4,
  "landLocalScarcityMaxPremiumRatio": 0.45,
  "landPriceModelStatus": "Giá game mốc Lv1 đúng 5,000 BD/ô 100 m² (1,300,000 VND/m² khi tỷ giá 26,000); Lv5 7,000 BD/ô (mức thử). Biến động mạnh theo đất được mua, không theo mật độ dân số. KHÔNG phải bảng giá nhà nước.",
  "retailPropertyPremiumPerLog2": 0.045,
  "retailBuildingLevelPremium": 0.025,
  "retailPropertyPremiumCap": 0.28,
  "roadFrontagePremiumRatio": 0.08,
  "roadLevelPremiumPerLevel": 0.04,
  "buildingResidualValueFactor": 0.85,
  "buildingUpgradeCostMultiplierByTargetLevel": [
    0,
    0,
    0.65,
    0.9,
    1.2,
    1.6
  ],
  "botBuildingUpgradeMaxPerReview": 8, // paid steps, one per property every 3 game days
  "businessProfitTaxRatio": 0,
  "transactionTaxRatio": 0.1,
  "dailyFactoryTenderCount": 16,
  "factoryOrdersPerIdleFactory": 0.85,
  "maxPendingFactoryOrders": 80,
  "factoryBidParticipationChance": 0.98,
  "factoryTenderLaborIndexRatio": 1.05,
  "factoryRevivalMinPendingOrders": 6,
  "factoryRevivalCooldownDays": 9,
  "storePerPhaseCustomerLimitEnabled": false,
  "retailInventoryRespondsToPopulation": true,
  "retailRestockDemandBuffer": 1.30,
  "retailStockTargetCapPerSku": 5000,
  "bankForeclosureGraceGameDays": 3,
  "bankCollateralRecoveryRatio": 0.65,
  "bankResalePriceRatio": 0.78,
  "botUnlistedOfferChancePerReview": 0.02,
  "npcScarceLandOffersPerDay": 5,
  "npcScarceLandCandidateScanLimit": 60,
  "unlistedOfferAcceptanceChance": 0.15,
  "unlistedPropertyPremiumRatio": 0.2,
  "initialCapitalReserveRatio": 0.2,
  "startingSalariesByLevelBDPerStaffPerShift": [
    3.5,
    4.0,
    4.5,
    5.3,
    6.2
  ],
  "shiftPopulationRatio": [
    1,
    0.8,
    0.7,
    1,
    0.5
  ],
  "shiftLabels": [
    "Sáng",
    "Trưa",
    "Chiều",
    "Tối",
    "Khuya"
  ],
  "npcCapitalsBD": Array(300).fill(100000),
  "npcNameMiddle": ["Minh", "Hoàng", "Quốc", "Gia", "Đức", "Thiên", "Nhật", "Thanh", "Bảo", "Ngọc", "Hải", "Anh", "Quang", "Hữu", "Khánh", "Tuấn", "Phúc", "Trọng", "Xuân", "Kim"],
  "npcNameGiven": ["An", "Bình", "Dương", "Huy", "Khang", "Kiệt", "Long", "Nam", "Phong", "Tâm", "Thịnh", "Vũ", "Đạt", "Linh", "Tú", "Vinh", "Hân", "Thành", "Khôi", "Sơn"],
  "npcNames": [], // Optional per-index custom names; empty entries use seeded generation.
  "npcMaximumCount": 300,
  "lotteryTicketPriceBD": 10,
  "lotteryNpcBuyChance": 0.5,
  "lotteryNpcMinTickets": 1,
  "lotteryNpcMaxTickets": 20,
  "lotteryPrizePoolShares": {"3":0.50,"2":0.15,"1":0.05},
  // v48: all 15 at once from day 1 if affordable; distribute dedicated reserve daily.
  "cryptoFirstLaunchDay": 1,
  "governmentCryptoShareOfRemainder": 0.50, // 50% of the 30% remainder = 15% of all revenue
  "cryptoMinSeedRatio": 0.01,
  "cryptoMinCashReserveRatio": 0.08,
  "cryptoOperatingReserveDays": 5,
  "npcDailyCashSplit": {"upgrade":0.40,"expansion":0.30,"crypto":0.15,"reserve":0.15}, // daily liquid capital (cash + AMM liquidation quote) after obligations
  "cryptoNpcMaxPoolBuyRatio": 0.02, // per order
  "cryptoNpcDailyMarketBuyRatio": 0.15, // legacy direct daily review; live phase execution does not use this cap
  "cryptoNpcPhaseMinOrderBD": 0.01,
  "cryptoNextProjectReserveRatio": 1,
  // ticker, name, fixed supply, opening price, relative BD allocation weight
  "cryptoCoins": [
    ["SLV","Solvian",50000,10,100000], ["NXR","Nexora",200000,5,150000],
    ["VTX","Veltrix",150000,2,50000], ["TNV","TerraNova",800000,1,75000],
    ["AUR","Aurion",100000,20,125000], ["PYX","Pyronex",300000,4,180000],
    ["LRX","Lunarix",1000000,2.5,250000], ["AQS","Aquaris",2000000,0.5,120000],
    ["ZTR","Zentora",10000000,0.2,200000], ["MWB","Mewbit",50000000,0.1,350000],
    ["ORV","Orvexa",300000,12,300000], ["SKY","Skyrion",500000,6,220000],
    ["VLR","Valora",150000,30,400000], ["KRS","Krysol",4000000,0.75,270000],
    ["AST","Astravon",1000000,15,500000]
  ],
  "sectors": [
    {
      "id": "convenience",
      "name": "Cửa hàng tiện lợi",
      "kind": "retail",
      "dailyOrdersPerResident": 0.006,
      "demandPctPerPhase": 6.25e-06,
      "estimatedCostRatio": 0.78,
      "wageMultiplier": 1.02,
      "buildCostBD": 4400,
      "licenseCostBD": 352,
      "products": [
        {
          "id": "convenience_01",
          "name": "Nước suối",
          "retailVND": 4000,
          "priceBD": 0.15,
          "costBD": 0.12,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_02",
          "name": "Nước ngọt lon",
          "retailVND": 6000,
          "priceBD": 0.23,
          "costBD": 0.18,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_03",
          "name": "Bánh mì sandwich",
          "retailVND": 8000,
          "priceBD": 0.31,
          "costBD": 0.24,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_04",
          "name": "Bánh quy bơ",
          "retailVND": 9000,
          "priceBD": 0.35,
          "costBD": 0.27,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_05",
          "name": "Sữa hộp",
          "retailVND": 11000,
          "priceBD": 0.42,
          "costBD": 0.33,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_06",
          "name": "Mì ly",
          "retailVND": 13000,
          "priceBD": 0.5,
          "costBD": 0.39,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_07",
          "name": "Sữa chua",
          "retailVND": 14000,
          "priceBD": 0.54,
          "costBD": 0.42,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_08",
          "name": "Kẹo dẻo",
          "retailVND": 14000,
          "priceBD": 0.54,
          "costBD": 0.42,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_09",
          "name": "Bánh gạo",
          "retailVND": 15000,
          "priceBD": 0.58,
          "costBD": 0.45,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_10",
          "name": "Xúc xích",
          "retailVND": 16000,
          "priceBD": 0.62,
          "costBD": 0.48,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_11",
          "name": "Kem que",
          "retailVND": 17000,
          "priceBD": 0.65,
          "costBD": 0.51,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_12",
          "name": "Pin AA",
          "retailVND": 19000,
          "priceBD": 0.73,
          "costBD": 0.57,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_13",
          "name": "Khăn giấy",
          "retailVND": 21000,
          "priceBD": 0.81,
          "costBD": 0.63,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_14",
          "name": "Khẩu trang",
          "retailVND": 23000,
          "priceBD": 0.89,
          "costBD": 0.69,
          "sourceConfidence": "estimate"
        },
        {
          "id": "convenience_15",
          "name": "Cà phê lon",
          "retailVND": 28000,
          "priceBD": 1.08,
          "costBD": 0.84,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "motorbikes",
      "name": "Cửa hàng xe máy",
      "kind": "retail",
      "dailyOrdersPerResident": 2.5e-05,
      "demandPctPerPhase": 2.6042e-08,
      "estimatedCostRatio": 0.92,
      "wageMultiplier": 1.32,
      "buildCostBD": 13000,
      "licenseCostBD": 1040,
      "products": [
        {
          "id": "motorbikes_01",
          "name": "Xe số phổ thông",
          "retailVND": 8120000,
          "priceBD": 312.55,
          "costBD": 287.55,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_02",
          "name": "Xe số cao cấp",
          "retailVND": 11600000,
          "priceBD": 446.5,
          "costBD": 410.78,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_03",
          "name": "Xe tay ga 110cc",
          "retailVND": 15950000,
          "priceBD": 613.93,
          "costBD": 564.82,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_04",
          "name": "Xe tay ga 125cc",
          "retailVND": 17980000,
          "priceBD": 692.07,
          "costBD": 636.7,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_05",
          "name": "Xe điện nhỏ",
          "retailVND": 21750000,
          "priceBD": 837.18,
          "costBD": 770.21,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_06",
          "name": "Xe điện lớn",
          "retailVND": 24360000,
          "priceBD": 937.64,
          "costBD": 862.63,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_07",
          "name": "Xe côn tay",
          "retailVND": 26100000,
          "priceBD": 1004.62,
          "costBD": 924.25,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_08",
          "name": "Xe địa hình",
          "retailVND": 27840000,
          "priceBD": 1071.59,
          "costBD": 985.86,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_09",
          "name": "Xe mini",
          "retailVND": 29000000,
          "priceBD": 1116.24,
          "costBD": 1026.94,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_10",
          "name": "Xe thể thao",
          "retailVND": 30160000,
          "priceBD": 1160.89,
          "costBD": 1068.02,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_11",
          "name": "Xe scooter",
          "retailVND": 32770000,
          "priceBD": 1261.35,
          "costBD": 1160.44,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_12",
          "name": "Xe touring",
          "retailVND": 36250000,
          "priceBD": 1395.3,
          "costBD": 1283.68,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_13",
          "name": "Xe máy cũ",
          "retailVND": 40020000,
          "priceBD": 1540.42,
          "costBD": 1417.19,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_14",
          "name": "Xe tay ga cũ",
          "retailVND": 44950000,
          "priceBD": 1730.18,
          "costBD": 1591.77,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motorbikes_15",
          "name": "Xe phân khối lớn",
          "retailVND": 53940000,
          "priceBD": 2076.21,
          "costBD": 1910.11,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "autoshop",
      "name": "Cửa hàng ô tô",
      "kind": "retail",
      "dailyOrdersPerResident": 8e-06,
      "demandPctPerPhase": 8.333e-09,
      "estimatedCostRatio": 0.96,
      "wageMultiplier": 1.5,
      "buildCostBD": 27000,
      "licenseCostBD": 2160,
      "products": [
        {
          "id": "autoshop_01",
          "name": "Hatchback A",
          "retailVND": 112000000,
          "priceBD": 4311.01,
          "costBD": 4138.57,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_02",
          "name": "Sedan B",
          "retailVND": 160000000,
          "priceBD": 6158.58,
          "costBD": 5912.24,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_03",
          "name": "Sedan C",
          "retailVND": 220000000,
          "priceBD": 8468.05,
          "costBD": 8129.33,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_04",
          "name": "SUV B",
          "retailVND": 248000000,
          "priceBD": 9545.8,
          "costBD": 9163.97,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_05",
          "name": "SUV C",
          "retailVND": 300000000,
          "priceBD": 11547.34,
          "costBD": 11085.45,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_06",
          "name": "SUV D",
          "retailVND": 336000000,
          "priceBD": 12933.03,
          "costBD": 12415.71,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_07",
          "name": "MPV 7 chỗ",
          "retailVND": 360000000,
          "priceBD": 13856.81,
          "costBD": 13302.54,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_08",
          "name": "Bán tải",
          "retailVND": 384000000,
          "priceBD": 14780.6,
          "costBD": 14189.38,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_09",
          "name": "Xe van",
          "retailVND": 400000000,
          "priceBD": 15396.46,
          "costBD": 14780.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_10",
          "name": "Xe điện đô thị",
          "retailVND": 416000000,
          "priceBD": 16012.32,
          "costBD": 15371.83,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_11",
          "name": "Xe điện SUV",
          "retailVND": 452000000,
          "priceBD": 17398.0,
          "costBD": 16702.08,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_12",
          "name": "Hybrid sedan",
          "retailVND": 500000000,
          "priceBD": 19245.57,
          "costBD": 18475.75,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_13",
          "name": "Hybrid SUV",
          "retailVND": 552000000,
          "priceBD": 21247.11,
          "costBD": 20397.23,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_14",
          "name": "Ô tô cũ hạng B",
          "retailVND": 620000000,
          "priceBD": 23864.51,
          "costBD": 22909.93,
          "sourceConfidence": "estimate"
        },
        {
          "id": "autoshop_15",
          "name": "Ô tô cũ SUV",
          "retailVND": 744000000,
          "priceBD": 28637.41,
          "costBD": 27491.91,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "shoes",
      "name": "Giày dép",
      "kind": "retail",
      "dailyOrdersPerResident": 0.00035,
      "demandPctPerPhase": 3.64583e-07,
      "estimatedCostRatio": 0.65,
      "wageMultiplier": 1.0,
      "buildCostBD": 5600,
      "licenseCostBD": 448,
      "products": [
        {
          "id": "shoes_01",
          "name": "Giày thể thao",
          "retailVND": 84000,
          "priceBD": 3.23,
          "costBD": 2.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_02",
          "name": "Giày chạy bộ",
          "retailVND": 120000,
          "priceBD": 4.62,
          "costBD": 3.0,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_03",
          "name": "Giày sandal",
          "retailVND": 164000,
          "priceBD": 6.31,
          "costBD": 4.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_04",
          "name": "Dép lê",
          "retailVND": 185000,
          "priceBD": 7.12,
          "costBD": 4.63,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_05",
          "name": "Dép quai ngang",
          "retailVND": 224000,
          "priceBD": 8.62,
          "costBD": 5.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_06",
          "name": "Giày da nam",
          "retailVND": 251000,
          "priceBD": 9.66,
          "costBD": 6.28,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_07",
          "name": "Giày cao gót",
          "retailVND": 269000,
          "priceBD": 10.35,
          "costBD": 6.73,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_08",
          "name": "Giày búp bê",
          "retailVND": 287000,
          "priceBD": 11.05,
          "costBD": 7.18,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_09",
          "name": "Giày lười",
          "retailVND": 299000,
          "priceBD": 11.51,
          "costBD": 7.48,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_10",
          "name": "Giày trẻ em",
          "retailVND": 311000,
          "priceBD": 11.97,
          "costBD": 7.78,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_11",
          "name": "Ủng mưa",
          "retailVND": 338000,
          "priceBD": 13.01,
          "costBD": 8.46,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_12",
          "name": "Giày bảo hộ",
          "retailVND": 374000,
          "priceBD": 14.4,
          "costBD": 9.36,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_13",
          "name": "Dép trẻ em",
          "retailVND": 413000,
          "priceBD": 15.9,
          "costBD": 10.34,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_14",
          "name": "Giày vải",
          "retailVND": 463000,
          "priceBD": 17.82,
          "costBD": 11.58,
          "sourceConfidence": "estimate"
        },
        {
          "id": "shoes_15",
          "name": "Giày tập gym",
          "retailVND": 556000,
          "priceBD": 21.4,
          "costBD": 13.91,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "cosmetics",
      "name": "Mỹ phẩm",
      "kind": "retail",
      "dailyOrdersPerResident": 0.0004,
      "demandPctPerPhase": 4.16667e-07,
      "estimatedCostRatio": 0.67,
      "wageMultiplier": 1.15,
      "buildCostBD": 7200,
      "licenseCostBD": 576,
      "products": [
        {
          "id": "cosmetics_01",
          "name": "Sữa rửa mặt",
          "retailVND": 50000,
          "priceBD": 1.92,
          "costBD": 1.29,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_02",
          "name": "Kem dưỡng",
          "retailVND": 72000,
          "priceBD": 2.77,
          "costBD": 1.86,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_03",
          "name": "Kem chống nắng",
          "retailVND": 99000,
          "priceBD": 3.81,
          "costBD": 2.55,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_04",
          "name": "Son dưỡng",
          "retailVND": 112000,
          "priceBD": 4.31,
          "costBD": 2.89,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_05",
          "name": "Son màu",
          "retailVND": 135000,
          "priceBD": 5.2,
          "costBD": 3.48,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_06",
          "name": "Tẩy trang",
          "retailVND": 151000,
          "priceBD": 5.81,
          "costBD": 3.89,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_07",
          "name": "Nước hoa",
          "retailVND": 162000,
          "priceBD": 6.24,
          "costBD": 4.18,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_08",
          "name": "Dầu gội",
          "retailVND": 173000,
          "priceBD": 6.66,
          "costBD": 4.46,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_09",
          "name": "Dầu xả",
          "retailVND": 180000,
          "priceBD": 6.93,
          "costBD": 4.64,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_10",
          "name": "Mặt nạ giấy",
          "retailVND": 187000,
          "priceBD": 7.2,
          "costBD": 4.82,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_11",
          "name": "Kem nền",
          "retailVND": 203000,
          "priceBD": 7.81,
          "costBD": 5.23,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_12",
          "name": "Phấn phủ",
          "retailVND": 225000,
          "priceBD": 8.66,
          "costBD": 5.8,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_13",
          "name": "Tẩy tế bào chết",
          "retailVND": 248000,
          "priceBD": 9.55,
          "costBD": 6.4,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_14",
          "name": "Dưỡng tóc",
          "retailVND": 279000,
          "priceBD": 10.74,
          "costBD": 7.2,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cosmetics_15",
          "name": "Nước hoa hồng",
          "retailVND": 335000,
          "priceBD": 12.89,
          "costBD": 8.64,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "furniture",
      "name": "Nội thất",
      "kind": "retail",
      "dailyOrdersPerResident": 4e-05,
      "demandPctPerPhase": 4.1667e-08,
      "estimatedCostRatio": 0.75,
      "wageMultiplier": 1.13,
      "buildCostBD": 10500,
      "licenseCostBD": 840,
      "products": [
        {
          "id": "furniture_01",
          "name": "Bàn gỗ",
          "retailVND": 182000,
          "priceBD": 7.01,
          "costBD": 5.26,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_02",
          "name": "Ghế gỗ",
          "retailVND": 260000,
          "priceBD": 10.01,
          "costBD": 7.51,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_03",
          "name": "Tủ áo",
          "retailVND": 358000,
          "priceBD": 13.78,
          "costBD": 10.33,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_04",
          "name": "Giường đôi",
          "retailVND": 403000,
          "priceBD": 15.51,
          "costBD": 11.63,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_05",
          "name": "Nệm",
          "retailVND": 488000,
          "priceBD": 18.78,
          "costBD": 14.09,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_06",
          "name": "Sofa băng",
          "retailVND": 546000,
          "priceBD": 21.02,
          "costBD": 15.77,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_07",
          "name": "Bàn ăn",
          "retailVND": 585000,
          "priceBD": 22.52,
          "costBD": 16.89,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_08",
          "name": "Ghế ăn",
          "retailVND": 624000,
          "priceBD": 24.02,
          "costBD": 18.02,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_09",
          "name": "Tủ giày",
          "retailVND": 650000,
          "priceBD": 25.02,
          "costBD": 18.77,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_10",
          "name": "Kệ sách",
          "retailVND": 676000,
          "priceBD": 26.02,
          "costBD": 19.52,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_11",
          "name": "Bàn học",
          "retailVND": 734000,
          "priceBD": 28.25,
          "costBD": 21.19,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_12",
          "name": "Ghế văn phòng",
          "retailVND": 812000,
          "priceBD": 31.25,
          "costBD": 23.44,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_13",
          "name": "Tủ bếp",
          "retailVND": 897000,
          "priceBD": 34.53,
          "costBD": 25.9,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_14",
          "name": "Bàn trà",
          "retailVND": 1008000,
          "priceBD": 38.8,
          "costBD": 29.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "furniture_15",
          "name": "Kệ tivi",
          "retailVND": 1209000,
          "priceBD": 46.54,
          "costBD": 34.91,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "vegetables",
      "name": "Rau củ",
      "kind": "retail",
      "dailyOrdersPerResident": 0.005,
      "demandPctPerPhase": 5.208333e-06,
      "estimatedCostRatio": 0.58,
      "wageMultiplier": 0.95,
      "buildCostBD": 2700,
      "licenseCostBD": 216,
      "products": [
        {
          "id": "vegetables_01",
          "name": "Rau muống 1 kg",
          "retailVND": 15000,
          "priceBD": 0.58,
          "costBD": 0.34,
          "sourceConfidence": "market_reference",
          "marketReferencePeriod": "2026-11",
          "marketReferenceLabel": "Giá chợ Việt Nam tham khảo tháng 11/2026; tùy địa phương"
        },
        {
          "id": "vegetables_02",
          "name": "Cà chua 1 kg",
          "retailVND": 25000,
          "priceBD": 0.96,
          "costBD": 0.56,
          "sourceConfidence": "market_reference",
          "marketReferencePeriod": "2026-11",
          "marketReferenceLabel": "Giá chợ Việt Nam tham khảo tháng 11/2026; tùy địa phương"
        },
        {
          "id": "vegetables_03",
          "name": "Cà rốt 1 kg",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.78,
          "sourceConfidence": "market_reference",
          "marketReferencePeriod": "2026-11",
          "marketReferenceLabel": "Giá chợ Việt Nam tham khảo tháng 11/2026; tùy địa phương"
        },
        {
          "id": "vegetables_04",
          "name": "Khoai tây 1 kg",
          "retailVND": 30000,
          "priceBD": 1.15,
          "costBD": 0.67,
          "sourceConfidence": "market_reference",
          "marketReferencePeriod": "2026-11",
          "marketReferenceLabel": "Giá chợ Việt Nam tham khảo tháng 11/2026; tùy địa phương"
        },
        {
          "id": "vegetables_05",
          "name": "Cải thảo 1 kg",
          "retailVND": 19900,
          "priceBD": 0.77,
          "costBD": 0.44,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegetables_06",
          "name": "Bắp cải 1 kg",
          "retailVND": 20000,
          "priceBD": 0.77,
          "costBD": 0.45,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegetables_07",
          "name": "Rau cải ngọt 1 kg",
          "retailVND": 20000,
          "priceBD": 0.77,
          "costBD": 0.45,
          "sourceConfidence": "market_reference",
          "marketReferencePeriod": "2026-11",
          "marketReferenceLabel": "Giá chợ Việt Nam tham khảo tháng 11/2026; tùy địa phương"
        },
        {
          "id": "vegetables_08",
          "name": "Xà lách 1 kg",
          "retailVND": 36000,
          "priceBD": 1.39,
          "costBD": 0.8,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegetables_09",
          "name": "Bí đỏ 1 kg",
          "retailVND": 25000,
          "priceBD": 0.96,
          "costBD": 0.56,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegetables_10",
          "name": "Dưa leo 1 kg",
          "retailVND": 20000,
          "priceBD": 0.77,
          "costBD": 0.45,
          "sourceConfidence": "market_reference",
          "marketReferencePeriod": "2026-11",
          "marketReferenceLabel": "Giá chợ Việt Nam tham khảo tháng 11/2026; tùy địa phương"
        },
        {
          "id": "vegetables_11",
          "name": "Hành tím 1 kg",
          "retailVND": 42000,
          "priceBD": 1.62,
          "costBD": 0.94,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegetables_12",
          "name": "Hành lá 1 kg",
          "retailVND": 48000,
          "priceBD": 1.85,
          "costBD": 1.07,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegetables_13",
          "name": "Đậu bắp 1 kg",
          "retailVND": 32000,
          "priceBD": 1.23,
          "costBD": 0.71,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegetables_14",
          "name": "Bắp ngọt 1 trái",
          "retailVND": 9000,
          "priceBD": 0.35,
          "costBD": 0.2,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegetables_15",
          "name": "Bí xanh 1 kg",
          "retailVND": 21000,
          "priceBD": 0.81,
          "costBD": 0.47,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "fashion",
      "name": "Thời trang",
      "kind": "retail",
      "dailyOrdersPerResident": 0.0005,
      "demandPctPerPhase": 5.20833e-07,
      "estimatedCostRatio": 0.64,
      "wageMultiplier": 1.03,
      "buildCostBD": 6500,
      "licenseCostBD": 520,
      "products": [
        {
          "id": "fashion_01",
          "name": "Áo thun nam",
          "retailVND": 56000,
          "priceBD": 2.16,
          "costBD": 1.38,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_02",
          "name": "Áo sơ mi nam",
          "retailVND": 80000,
          "priceBD": 3.08,
          "costBD": 1.97,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_03",
          "name": "Áo polo",
          "retailVND": 109000,
          "priceBD": 4.2,
          "costBD": 2.69,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_04",
          "name": "Quần jean",
          "retailVND": 123000,
          "priceBD": 4.73,
          "costBD": 3.03,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_05",
          "name": "Quần kaki",
          "retailVND": 149000,
          "priceBD": 5.74,
          "costBD": 3.67,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_06",
          "name": "Áo khoác",
          "retailVND": 167000,
          "priceBD": 6.43,
          "costBD": 4.12,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_07",
          "name": "Áo hoodie",
          "retailVND": 179000,
          "priceBD": 6.89,
          "costBD": 4.41,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_08",
          "name": "Áo sơ mi nữ",
          "retailVND": 191000,
          "priceBD": 7.35,
          "costBD": 4.7,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_09",
          "name": "Chân váy",
          "retailVND": 199000,
          "priceBD": 7.66,
          "costBD": 4.9,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_10",
          "name": "Đầm công sở",
          "retailVND": 207000,
          "priceBD": 7.97,
          "costBD": 5.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_11",
          "name": "Quần short",
          "retailVND": 225000,
          "priceBD": 8.66,
          "costBD": 5.54,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_12",
          "name": "Đồ ngủ",
          "retailVND": 249000,
          "priceBD": 9.58,
          "costBD": 6.13,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_13",
          "name": "Áo chống nắng",
          "retailVND": 275000,
          "priceBD": 10.59,
          "costBD": 6.78,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_14",
          "name": "Váy maxi",
          "retailVND": 308000,
          "priceBD": 11.86,
          "costBD": 7.59,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fashion_15",
          "name": "Áo len",
          "retailVND": 370000,
          "priceBD": 14.24,
          "costBD": 9.11,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "fruits",
      "name": "Trái cây",
      "kind": "retail",
      "dailyOrdersPerResident": 0.003,
      "demandPctPerPhase": 3.125e-06,
      "estimatedCostRatio": 0.66,
      "wageMultiplier": 0.95,
      "buildCostBD": 2900,
      "licenseCostBD": 232,
      "products": [
        {
          "id": "fruits_01",
          "name": "Chuối 1 kg",
          "retailVND": 21900,
          "priceBD": 0.84,
          "costBD": 0.56,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_02",
          "name": "Cam sành 1 kg",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.89,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_03",
          "name": "Táo nhập 1 kg",
          "retailVND": 135000,
          "priceBD": 5.2,
          "costBD": 3.43,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_04",
          "name": "Dưa hấu 1 kg",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.56,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_05",
          "name": "Xoài 1 kg",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.89,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_06",
          "name": "Ổi 1 kg",
          "retailVND": 28000,
          "priceBD": 1.08,
          "costBD": 0.71,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_07",
          "name": "Bưởi 1 quả",
          "retailVND": 45000,
          "priceBD": 1.73,
          "costBD": 1.14,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_08",
          "name": "Lê 1 kg",
          "retailVND": 85000,
          "priceBD": 3.27,
          "costBD": 2.16,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_09",
          "name": "Nho 1 kg",
          "retailVND": 110000,
          "priceBD": 4.23,
          "costBD": 2.79,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_10",
          "name": "Đu đủ 1 kg",
          "retailVND": 25000,
          "priceBD": 0.96,
          "costBD": 0.64,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_11",
          "name": "Thanh long 1 kg",
          "retailVND": 32000,
          "priceBD": 1.23,
          "costBD": 0.81,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_12",
          "name": "Dứa 1 quả",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.56,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_13",
          "name": "Mãng cầu 1 kg",
          "retailVND": 55000,
          "priceBD": 2.12,
          "costBD": 1.4,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_14",
          "name": "Chôm chôm 1 kg",
          "retailVND": 48000,
          "priceBD": 1.85,
          "costBD": 1.22,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fruits_15",
          "name": "Mít 1 kg",
          "retailVND": 45000,
          "priceBD": 1.73,
          "costBD": 1.14,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "grocery",
      "name": "Tạp hóa",
      "kind": "retail",
      "dailyOrdersPerResident": 0.009,
      "demandPctPerPhase": 9.375e-06,
      "estimatedCostRatio": 0.81,
      "wageMultiplier": 1,
      "buildCostBD": 3200,
      "licenseCostBD": 256,
      "products": [
        {
          "id": "grocery_01",
          "name": "Gạo ST25 1 kg",
          "retailVND": 26000,
          "priceBD": 1,
          "costBD": 0.81,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "grocery_02",
          "name": "Dầu ăn 1 lít",
          "retailVND": 58900,
          "priceBD": 2.27,
          "costBD": 1.84,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "grocery_03",
          "name": "Mì gói 1 gói",
          "retailVND": 4700,
          "priceBD": 0.18,
          "costBD": 0.15,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "grocery_04",
          "name": "Sữa tươi 1 lít",
          "retailVND": 38200,
          "priceBD": 1.47,
          "costBD": 1.19,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "grocery_05",
          "name": "Trứng gà 1 quả",
          "retailVND": 2950,
          "priceBD": 0.11,
          "costBD": 0.09,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "grocery_06",
          "name": "Đường 1 kg",
          "retailVND": 29900,
          "priceBD": 1.15,
          "costBD": 0.93,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "grocery_07",
          "name": "Muối iốt 500 g",
          "retailVND": 9800,
          "priceBD": 0.38,
          "costBD": 0.31,
          "sourceConfidence": "estimate"
        },
        {
          "id": "grocery_08",
          "name": "Nước mắm 500 ml",
          "retailVND": 36000,
          "priceBD": 1.39,
          "costBD": 1.12,
          "sourceConfidence": "estimate"
        },
        {
          "id": "grocery_09",
          "name": "Nước rửa chén 750 g",
          "retailVND": 25000,
          "priceBD": 0.96,
          "costBD": 0.78,
          "sourceConfidence": "estimate"
        },
        {
          "id": "grocery_10",
          "name": "Giấy vệ sinh 1 cuộn",
          "retailVND": 11690,
          "priceBD": 0.45,
          "costBD": 0.36,
          "sourceConfidence": "estimate"
        },
        {
          "id": "grocery_11",
          "name": "Sữa chua 1 hộp",
          "retailVND": 5700,
          "priceBD": 0.22,
          "costBD": 0.18,
          "sourceConfidence": "estimate"
        },
        {
          "id": "grocery_12",
          "name": "Nước uống 500 ml",
          "retailVND": 6000,
          "priceBD": 0.23,
          "costBD": 0.19,
          "sourceConfidence": "estimate"
        },
        {
          "id": "grocery_13",
          "name": "Bánh quy gói",
          "retailVND": 24000,
          "priceBD": 0.92,
          "costBD": 0.75,
          "sourceConfidence": "estimate"
        },
        {
          "id": "grocery_14",
          "name": "Bột giặt 1 kg",
          "retailVND": 48900,
          "priceBD": 1.88,
          "costBD": 1.52,
          "sourceConfidence": "estimate"
        },
        {
          "id": "grocery_15",
          "name": "Cà phê hòa tan hộp",
          "retailVND": 55000,
          "priceBD": 2.12,
          "costBD": 1.71,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "stationery",
      "name": "Văn phòng phẩm",
      "kind": "retail",
      "dailyOrdersPerResident": 0.00033,
      "demandPctPerPhase": 3.4375e-07,
      "estimatedCostRatio": 0.65,
      "wageMultiplier": 0.93,
      "buildCostBD": 3300,
      "licenseCostBD": 264,
      "products": [
        {
          "id": "stationery_01",
          "name": "Bút bi",
          "retailVND": 10000,
          "priceBD": 0.38,
          "costBD": 0.25,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_02",
          "name": "Bút chì",
          "retailVND": 14000,
          "priceBD": 0.54,
          "costBD": 0.35,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_03",
          "name": "Vở 96 trang",
          "retailVND": 19000,
          "priceBD": 0.73,
          "costBD": 0.47,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_04",
          "name": "Sổ tay",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.55,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_05",
          "name": "Giấy A4",
          "retailVND": 26000,
          "priceBD": 1.0,
          "costBD": 0.65,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_06",
          "name": "Tập hồ sơ",
          "retailVND": 29000,
          "priceBD": 1.12,
          "costBD": 0.73,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_07",
          "name": "Kẹp giấy",
          "retailVND": 32000,
          "priceBD": 1.23,
          "costBD": 0.8,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_08",
          "name": "Băng dính",
          "retailVND": 34000,
          "priceBD": 1.31,
          "costBD": 0.85,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_09",
          "name": "Bút dạ",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.88,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_10",
          "name": "Bìa cứng",
          "retailVND": 36000,
          "priceBD": 1.39,
          "costBD": 0.9,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_11",
          "name": "Thước kẻ",
          "retailVND": 40000,
          "priceBD": 1.54,
          "costBD": 1.0,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_12",
          "name": "Tẩy",
          "retailVND": 44000,
          "priceBD": 1.69,
          "costBD": 1.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_13",
          "name": "Kéo",
          "retailVND": 48000,
          "priceBD": 1.85,
          "costBD": 1.2,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_14",
          "name": "Keo dán",
          "retailVND": 54000,
          "priceBD": 2.08,
          "costBD": 1.35,
          "sourceConfidence": "estimate"
        },
        {
          "id": "stationery_15",
          "name": "Mực in",
          "retailVND": 65000,
          "priceBD": 2.5,
          "costBD": 1.62,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "home",
      "name": "Điện gia dụng",
      "kind": "retail",
      "dailyOrdersPerResident": 8e-05,
      "demandPctPerPhase": 8.3333e-08,
      "estimatedCostRatio": 0.79,
      "wageMultiplier": 1.16,
      "buildCostBD": 5200,
      "licenseCostBD": 416,
      "products": [
        {
          "id": "home_01",
          "name": "Nồi cơm điện cơ 1.8 l",
          "retailVND": 480000,
          "priceBD": 18.48,
          "costBD": 14.6,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "home_02",
          "name": "Nồi cơm điện tử",
          "retailVND": 790000,
          "priceBD": 30.41,
          "costBD": 24.02,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "home_03",
          "name": "Ấm siêu tốc",
          "retailVND": 250000,
          "priceBD": 9.62,
          "costBD": 7.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_04",
          "name": "Máy xay sinh tố",
          "retailVND": 650000,
          "priceBD": 25.02,
          "costBD": 19.77,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "home_05",
          "name": "Quạt bàn",
          "retailVND": 350000,
          "priceBD": 13.47,
          "costBD": 10.64,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_06",
          "name": "Quạt đứng",
          "retailVND": 650000,
          "priceBD": 25.02,
          "costBD": 19.77,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_07",
          "name": "Bàn ủi hơi nước",
          "retailVND": 480000,
          "priceBD": 18.48,
          "costBD": 14.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_08",
          "name": "Bếp điện đơn",
          "retailVND": 590000,
          "priceBD": 22.71,
          "costBD": 17.94,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_09",
          "name": "Nồi chiên không dầu",
          "retailVND": 650000,
          "priceBD": 25.02,
          "costBD": 19.77,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_10",
          "name": "Bếp từ",
          "retailVND": 990000,
          "priceBD": 38.11,
          "costBD": 30.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_11",
          "name": "Máy hút bụi cầm tay",
          "retailVND": 850000,
          "priceBD": 32.72,
          "costBD": 25.85,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_12",
          "name": "Máy sấy tóc",
          "retailVND": 230000,
          "priceBD": 8.85,
          "costBD": 6.99,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_13",
          "name": "Máy đánh trứng",
          "retailVND": 340000,
          "priceBD": 13.09,
          "costBD": 10.34,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_14",
          "name": "Máy ép trái cây",
          "retailVND": 1300000,
          "priceBD": 50.04,
          "costBD": 39.53,
          "sourceConfidence": "estimate"
        },
        {
          "id": "home_15",
          "name": "Bình giữ nhiệt",
          "retailVND": 180000,
          "priceBD": 6.93,
          "costBD": 5.47,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "electronics",
      "name": "Điện lạnh & điện máy",
      "kind": "retail",
      "dailyOrdersPerResident": 3.5e-05,
      "demandPctPerPhase": 3.6458e-08,
      "estimatedCostRatio": 0.85,
      "wageMultiplier": 1.28,
      "buildCostBD": 6500,
      "licenseCostBD": 520,
      "products": [
        {
          "id": "electronics_01",
          "name": "Máy lạnh 1HP",
          "retailVND": 6500000,
          "priceBD": 250.19,
          "costBD": 212.66,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_02",
          "name": "Máy lạnh 1.5HP",
          "retailVND": 8500000,
          "priceBD": 327.17,
          "costBD": 278.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_03",
          "name": "Tủ lạnh 180L",
          "retailVND": 5500000,
          "priceBD": 211.7,
          "costBD": 179.95,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_04",
          "name": "Tủ lạnh 300L",
          "retailVND": 8500000,
          "priceBD": 327.17,
          "costBD": 278.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_05",
          "name": "Máy giặt 8kg",
          "retailVND": 5000000,
          "priceBD": 192.46,
          "costBD": 163.59,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_06",
          "name": "Máy giặt 10kg",
          "retailVND": 7900000,
          "priceBD": 304.08,
          "costBD": 258.47,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_07",
          "name": "Máy lọc không khí",
          "retailVND": 2900000,
          "priceBD": 111.62,
          "costBD": 94.88,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_08",
          "name": "Máy nước nóng",
          "retailVND": 2100000,
          "priceBD": 80.83,
          "costBD": 68.71,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_09",
          "name": "Tivi 43 inch",
          "retailVND": 5800000,
          "priceBD": 223.25,
          "costBD": 189.76,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_10",
          "name": "Tivi 55 inch",
          "retailVND": 9800000,
          "priceBD": 377.21,
          "costBD": 320.63,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_11",
          "name": "Máy lọc nước",
          "retailVND": 3900000,
          "priceBD": 150.12,
          "costBD": 127.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_12",
          "name": "Tủ đông mini",
          "retailVND": 5800000,
          "priceBD": 223.25,
          "costBD": 189.76,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_13",
          "name": "Máy sấy quần áo",
          "retailVND": 8500000,
          "priceBD": 327.17,
          "costBD": 278.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_14",
          "name": "Máy hút mùi",
          "retailVND": 2500000,
          "priceBD": 96.23,
          "costBD": 81.79,
          "sourceConfidence": "estimate"
        },
        {
          "id": "electronics_15",
          "name": "Lò vi sóng",
          "retailVND": 1800000,
          "priceBD": 69.28,
          "costBD": 58.89,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "phone",
      "name": "Điện thoại & phụ kiện",
      "kind": "retail",
      "dailyOrdersPerResident": 6.5e-05,
      "demandPctPerPhase": 6.7708e-08,
      "estimatedCostRatio": 0.86,
      "wageMultiplier": 1.2,
      "buildCostBD": 9300,
      "licenseCostBD": 744,
      "products": [
        {
          "id": "phone_01",
          "name": "Điện thoại phổ thông",
          "retailVND": 70000,
          "priceBD": 2.69,
          "costBD": 2.31,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_02",
          "name": "Điện thoại Android",
          "retailVND": 100000,
          "priceBD": 3.85,
          "costBD": 3.31,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_03",
          "name": "Điện thoại cao cấp",
          "retailVND": 138000,
          "priceBD": 5.31,
          "costBD": 4.57,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_04",
          "name": "Ốp lưng",
          "retailVND": 155000,
          "priceBD": 5.97,
          "costBD": 5.13,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_05",
          "name": "Kính cường lực",
          "retailVND": 188000,
          "priceBD": 7.24,
          "costBD": 6.23,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_06",
          "name": "Sạc nhanh",
          "retailVND": 210000,
          "priceBD": 8.08,
          "costBD": 6.95,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_07",
          "name": "Cáp USB C",
          "retailVND": 225000,
          "priceBD": 8.66,
          "costBD": 7.45,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_08",
          "name": "Pin dự phòng",
          "retailVND": 240000,
          "priceBD": 9.24,
          "costBD": 7.95,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_09",
          "name": "Tai nghe dây",
          "retailVND": 250000,
          "priceBD": 9.62,
          "costBD": 8.27,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_10",
          "name": "Tai nghe Bluetooth",
          "retailVND": 260000,
          "priceBD": 10.01,
          "costBD": 8.61,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_11",
          "name": "Loa mini",
          "retailVND": 282000,
          "priceBD": 10.85,
          "costBD": 9.33,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_12",
          "name": "Thẻ nhớ",
          "retailVND": 312000,
          "priceBD": 12.01,
          "costBD": 10.33,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_13",
          "name": "Giá đỡ điện thoại",
          "retailVND": 345000,
          "priceBD": 13.28,
          "costBD": 11.42,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_14",
          "name": "Bộ sạc ô tô",
          "retailVND": 388000,
          "priceBD": 14.93,
          "costBD": 12.84,
          "sourceConfidence": "estimate"
        },
        {
          "id": "phone_15",
          "name": "Dây đeo",
          "retailVND": 465000,
          "priceBD": 17.9,
          "costBD": 15.39,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "toys",
      "name": "Đồ chơi trẻ em",
      "kind": "retail",
      "dailyOrdersPerResident": 0.00013,
      "demandPctPerPhase": 1.35417e-07,
      "estimatedCostRatio": 0.69,
      "wageMultiplier": 1.0,
      "buildCostBD": 4500,
      "licenseCostBD": 360,
      "products": [
        {
          "id": "toys_01",
          "name": "Búp bê",
          "retailVND": 42000,
          "priceBD": 1.62,
          "costBD": 1.12,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_02",
          "name": "Xe mô hình",
          "retailVND": 60000,
          "priceBD": 2.31,
          "costBD": 1.59,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_03",
          "name": "Bộ xếp hình",
          "retailVND": 82000,
          "priceBD": 3.16,
          "costBD": 2.18,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_04",
          "name": "Bóng cao su",
          "retailVND": 93000,
          "priceBD": 3.58,
          "costBD": 2.47,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_05",
          "name": "Robot mini",
          "retailVND": 112000,
          "priceBD": 4.31,
          "costBD": 2.97,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_06",
          "name": "Gấu bông",
          "retailVND": 126000,
          "priceBD": 4.85,
          "costBD": 3.35,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_07",
          "name": "Sách tô màu",
          "retailVND": 135000,
          "priceBD": 5.2,
          "costBD": 3.59,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_08",
          "name": "Bộ đất nặn",
          "retailVND": 144000,
          "priceBD": 5.54,
          "costBD": 3.82,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_09",
          "name": "Đồ chơi gỗ",
          "retailVND": 150000,
          "priceBD": 5.77,
          "costBD": 3.98,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_10",
          "name": "Cờ vua",
          "retailVND": 156000,
          "priceBD": 6.0,
          "costBD": 4.14,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_11",
          "name": "Bộ xếp hình nam châm",
          "retailVND": 169000,
          "priceBD": 6.51,
          "costBD": 4.49,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_12",
          "name": "Ô tô điều khiển",
          "retailVND": 188000,
          "priceBD": 7.24,
          "costBD": 5.0,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_13",
          "name": "Máy bay mô hình",
          "retailVND": 207000,
          "priceBD": 7.97,
          "costBD": 5.5,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_14",
          "name": "Đàn đồ chơi",
          "retailVND": 232000,
          "priceBD": 8.93,
          "costBD": 6.16,
          "sourceConfidence": "estimate"
        },
        {
          "id": "toys_15",
          "name": "Trò chơi trí tuệ",
          "retailVND": 279000,
          "priceBD": 10.74,
          "costBD": 7.41,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "dessert",
      "name": "Chè & tráng miệng",
      "kind": "food",
      "dailyOrdersPerResident": 0.0011,
      "demandPctPerPhase": 1.145833e-06,
      "estimatedCostRatio": 0.42,
      "wageMultiplier": 0.94,
      "buildCostBD": 3200,
      "licenseCostBD": 256,
      "products": [
        {
          "id": "dessert_01",
          "name": "Chè đậu đen",
          "retailVND": 8000,
          "priceBD": 0.31,
          "costBD": 0.13,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_02",
          "name": "Chè đậu xanh",
          "retailVND": 11000,
          "priceBD": 0.42,
          "costBD": 0.18,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_03",
          "name": "Chè ba màu",
          "retailVND": 15000,
          "priceBD": 0.58,
          "costBD": 0.24,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_04",
          "name": "Chè bưởi",
          "retailVND": 17000,
          "priceBD": 0.65,
          "costBD": 0.27,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_05",
          "name": "Chè Thái",
          "retailVND": 20000,
          "priceBD": 0.77,
          "costBD": 0.32,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_06",
          "name": "Chè khúc bạch",
          "retailVND": 23000,
          "priceBD": 0.89,
          "costBD": 0.37,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_07",
          "name": "Chè khoai dẻo",
          "retailVND": 24000,
          "priceBD": 0.92,
          "costBD": 0.39,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_08",
          "name": "Kem dừa",
          "retailVND": 26000,
          "priceBD": 1.0,
          "costBD": 0.42,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_09",
          "name": "Kem vani",
          "retailVND": 27000,
          "priceBD": 1.04,
          "costBD": 0.44,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_10",
          "name": "Kem socola",
          "retailVND": 28000,
          "priceBD": 1.08,
          "costBD": 0.45,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_11",
          "name": "Kem dâu",
          "retailVND": 31000,
          "priceBD": 1.19,
          "costBD": 0.5,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_12",
          "name": "Bánh flan",
          "retailVND": 34000,
          "priceBD": 1.31,
          "costBD": 0.55,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_13",
          "name": "Sữa chua nếp cẩm",
          "retailVND": 37000,
          "priceBD": 1.42,
          "costBD": 0.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_14",
          "name": "Tào phớ",
          "retailVND": 42000,
          "priceBD": 1.62,
          "costBD": 0.68,
          "sourceConfidence": "estimate"
        },
        {
          "id": "dessert_15",
          "name": "Panna cotta",
          "retailVND": 50000,
          "priceBD": 1.92,
          "costBD": 0.81,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "drinks",
      "name": "Cà phê & trà sữa",
      "kind": "food",
      "dailyOrdersPerResident": 0.0032,
      "demandPctPerPhase": 3.333333e-06,
      "estimatedCostRatio": 0.42,
      "wageMultiplier": 1.03,
      "buildCostBD": 3600,
      "licenseCostBD": 288,
      "products": [
        {
          "id": "drinks_01",
          "name": "Cà phê đen đá",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.36,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_02",
          "name": "Cà phê sữa đá",
          "retailVND": 29000,
          "priceBD": 1.12,
          "costBD": 0.47,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_03",
          "name": "Bạc xỉu",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.57,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_04",
          "name": "Cappuccino",
          "retailVND": 49000,
          "priceBD": 1.89,
          "costBD": 0.79,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_05",
          "name": "Latte",
          "retailVND": 49000,
          "priceBD": 1.89,
          "costBD": 0.79,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_06",
          "name": "Americano",
          "retailVND": 39000,
          "priceBD": 1.5,
          "costBD": 0.63,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_07",
          "name": "Trà sữa truyền thống",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.57,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_08",
          "name": "Trà sữa trân châu",
          "retailVND": 42000,
          "priceBD": 1.62,
          "costBD": 0.68,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_09",
          "name": "Trà sữa matcha",
          "retailVND": 49000,
          "priceBD": 1.89,
          "costBD": 0.79,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_10",
          "name": "Trà sữa khoai môn",
          "retailVND": 42000,
          "priceBD": 1.62,
          "costBD": 0.68,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_11",
          "name": "Trà đào",
          "retailVND": 45000,
          "priceBD": 1.73,
          "costBD": 0.73,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_12",
          "name": "Trà vải",
          "retailVND": 45000,
          "priceBD": 1.73,
          "costBD": 0.73,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_13",
          "name": "Trà sen vàng",
          "retailVND": 55000,
          "priceBD": 2.12,
          "costBD": 0.89,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_14",
          "name": "Trà chanh",
          "retailVND": 25000,
          "priceBD": 0.96,
          "costBD": 0.4,
          "sourceConfidence": "estimate"
        },
        {
          "id": "drinks_15",
          "name": "Cacao nóng",
          "retailVND": 39000,
          "priceBD": 1.5,
          "costBD": 0.63,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "juice",
      "name": "Nước ép & sinh tố",
      "kind": "food",
      "dailyOrdersPerResident": 0.0013,
      "demandPctPerPhase": 1.354167e-06,
      "estimatedCostRatio": 0.42,
      "wageMultiplier": 1.0,
      "buildCostBD": 3200,
      "licenseCostBD": 256,
      "products": [
        {
          "id": "juice_01",
          "name": "Nước cam",
          "retailVND": 10000,
          "priceBD": 0.38,
          "costBD": 0.16,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_02",
          "name": "Nước xoài",
          "retailVND": 14000,
          "priceBD": 0.54,
          "costBD": 0.23,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_03",
          "name": "Nước táo",
          "retailVND": 19000,
          "priceBD": 0.73,
          "costBD": 0.31,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_04",
          "name": "Nước ổi",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.36,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_05",
          "name": "Nước ép dứa",
          "retailVND": 26000,
          "priceBD": 1.0,
          "costBD": 0.42,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_06",
          "name": "Nước dưa hấu",
          "retailVND": 29000,
          "priceBD": 1.12,
          "costBD": 0.47,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_07",
          "name": "Sinh tố bơ",
          "retailVND": 32000,
          "priceBD": 1.23,
          "costBD": 0.52,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_08",
          "name": "Sinh tố xoài",
          "retailVND": 34000,
          "priceBD": 1.31,
          "costBD": 0.55,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_09",
          "name": "Sinh tố dâu",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.57,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_10",
          "name": "Sinh tố chuối",
          "retailVND": 36000,
          "priceBD": 1.39,
          "costBD": 0.58,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_11",
          "name": "Sinh tố mãng cầu",
          "retailVND": 40000,
          "priceBD": 1.54,
          "costBD": 0.65,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_12",
          "name": "Nước mía",
          "retailVND": 44000,
          "priceBD": 1.69,
          "costBD": 0.71,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_13",
          "name": "Nước chanh",
          "retailVND": 48000,
          "priceBD": 1.85,
          "costBD": 0.78,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_14",
          "name": "Nước dừa",
          "retailVND": 54000,
          "priceBD": 2.08,
          "costBD": 0.87,
          "sourceConfidence": "estimate"
        },
        {
          "id": "juice_15",
          "name": "Trà tắc",
          "retailVND": 65000,
          "priceBD": 2.5,
          "costBD": 1.05,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "noodles",
      "name": "Phở & bún",
      "kind": "food",
      "dailyOrdersPerResident": 0.0025,
      "demandPctPerPhase": 2.604167e-06,
      "estimatedCostRatio": 0.47,
      "wageMultiplier": 1.1,
      "buildCostBD": 4300,
      "licenseCostBD": 344,
      "products": [
        {
          "id": "noodles_01",
          "name": "Phở bò tái",
          "retailVND": 14000,
          "priceBD": 0.54,
          "costBD": 0.25,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_02",
          "name": "Phở bò chín",
          "retailVND": 20000,
          "priceBD": 0.77,
          "costBD": 0.36,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_03",
          "name": "Phở gà",
          "retailVND": 27000,
          "priceBD": 1.04,
          "costBD": 0.49,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_04",
          "name": "Bún bò",
          "retailVND": 30000,
          "priceBD": 1.15,
          "costBD": 0.54,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_05",
          "name": "Bún riêu",
          "retailVND": 37000,
          "priceBD": 1.42,
          "costBD": 0.67,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_06",
          "name": "Bún mọc",
          "retailVND": 41000,
          "priceBD": 1.58,
          "costBD": 0.74,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_07",
          "name": "Bún chả",
          "retailVND": 44000,
          "priceBD": 1.69,
          "costBD": 0.79,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_08",
          "name": "Bún thịt nướng",
          "retailVND": 47000,
          "priceBD": 1.81,
          "costBD": 0.85,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_09",
          "name": "Hủ tiếu",
          "retailVND": 49000,
          "priceBD": 1.89,
          "costBD": 0.89,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_10",
          "name": "Mì hoành thánh",
          "retailVND": 51000,
          "priceBD": 1.96,
          "costBD": 0.92,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_11",
          "name": "Bánh canh",
          "retailVND": 55000,
          "priceBD": 2.12,
          "costBD": 1.0,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_12",
          "name": "Miến gà",
          "retailVND": 61000,
          "priceBD": 2.35,
          "costBD": 1.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_13",
          "name": "Bún cá",
          "retailVND": 68000,
          "priceBD": 2.62,
          "costBD": 1.23,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_14",
          "name": "Bún mắm",
          "retailVND": 76000,
          "priceBD": 2.93,
          "costBD": 1.38,
          "sourceConfidence": "estimate"
        },
        {
          "id": "noodles_15",
          "name": "Bún đậu",
          "retailVND": 91000,
          "priceBD": 3.5,
          "costBD": 1.65,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "seafoodfood",
      "name": "Quán hải sản",
      "kind": "food",
      "dailyOrdersPerResident": 0.00025,
      "demandPctPerPhase": 2.60417e-07,
      "estimatedCostRatio": 0.58,
      "wageMultiplier": 1.23,
      "buildCostBD": 8500,
      "licenseCostBD": 680,
      "products": [
        {
          "id": "seafoodfood_01",
          "name": "Tôm hấp",
          "retailVND": 46000,
          "priceBD": 1.77,
          "costBD": 1.03,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_02",
          "name": "Tôm nướng",
          "retailVND": 66000,
          "priceBD": 2.54,
          "costBD": 1.47,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_03",
          "name": "Mực hấp",
          "retailVND": 91000,
          "priceBD": 3.5,
          "costBD": 2.03,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_04",
          "name": "Mực nướng",
          "retailVND": 102000,
          "priceBD": 3.93,
          "costBD": 2.28,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_05",
          "name": "Cua rang",
          "retailVND": 124000,
          "priceBD": 4.77,
          "costBD": 2.77,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_06",
          "name": "Ghẹ hấp",
          "retailVND": 139000,
          "priceBD": 5.35,
          "costBD": 3.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_07",
          "name": "Nghêu hấp",
          "retailVND": 148000,
          "priceBD": 5.7,
          "costBD": 3.31,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_08",
          "name": "Sò nướng",
          "retailVND": 158000,
          "priceBD": 6.08,
          "costBD": 3.53,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_09",
          "name": "Ốc len",
          "retailVND": 165000,
          "priceBD": 6.35,
          "costBD": 3.68,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_10",
          "name": "Lẩu hải sản",
          "retailVND": 172000,
          "priceBD": 6.62,
          "costBD": 3.84,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_11",
          "name": "Cá hấp",
          "retailVND": 186000,
          "priceBD": 7.16,
          "costBD": 4.15,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_12",
          "name": "Cá chiên",
          "retailVND": 206000,
          "priceBD": 7.93,
          "costBD": 4.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_13",
          "name": "Cháo hải sản",
          "retailVND": 228000,
          "priceBD": 8.78,
          "costBD": 5.09,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_14",
          "name": "Bạch tuộc nướng",
          "retailVND": 256000,
          "priceBD": 9.85,
          "costBD": 5.71,
          "sourceConfidence": "estimate"
        },
        {
          "id": "seafoodfood_15",
          "name": "Cá nướng",
          "retailVND": 307000,
          "priceBD": 11.82,
          "costBD": 6.86,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "bbq",
      "name": "Quán nướng & lẩu",
      "kind": "food",
      "dailyOrdersPerResident": 0.00048,
      "demandPctPerPhase": 5e-07,
      "estimatedCostRatio": 0.53,
      "wageMultiplier": 1.22,
      "buildCostBD": 9500,
      "licenseCostBD": 760,
      "products": [
        {
          "id": "bbq_01",
          "name": "Thịt ba chỉ nướng",
          "retailVND": 42000,
          "priceBD": 1.62,
          "costBD": 0.86,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_02",
          "name": "Bò nướng",
          "retailVND": 60000,
          "priceBD": 2.31,
          "costBD": 1.22,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_03",
          "name": "Gà nướng",
          "retailVND": 82000,
          "priceBD": 3.16,
          "costBD": 1.67,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_04",
          "name": "Sườn nướng",
          "retailVND": 93000,
          "priceBD": 3.58,
          "costBD": 1.9,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_05",
          "name": "Bò lá lốt",
          "retailVND": 112000,
          "priceBD": 4.31,
          "costBD": 2.28,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_06",
          "name": "Hải sản nướng",
          "retailVND": 126000,
          "priceBD": 4.85,
          "costBD": 2.57,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_07",
          "name": "Rau nướng",
          "retailVND": 135000,
          "priceBD": 5.2,
          "costBD": 2.76,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_08",
          "name": "Lẩu bò",
          "retailVND": 144000,
          "priceBD": 5.54,
          "costBD": 2.94,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_09",
          "name": "Lẩu gà",
          "retailVND": 150000,
          "priceBD": 5.77,
          "costBD": 3.06,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_10",
          "name": "Lẩu nấm",
          "retailVND": 156000,
          "priceBD": 6.0,
          "costBD": 3.18,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_11",
          "name": "Lẩu Thái",
          "retailVND": 169000,
          "priceBD": 6.51,
          "costBD": 3.45,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_12",
          "name": "Lẩu hải sản",
          "retailVND": 188000,
          "priceBD": 7.24,
          "costBD": 3.84,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_13",
          "name": "Xiên nướng",
          "retailVND": 207000,
          "priceBD": 7.97,
          "costBD": 4.22,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_14",
          "name": "Bạch tuộc nướng",
          "retailVND": 232000,
          "priceBD": 8.93,
          "costBD": 4.73,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bbq_15",
          "name": "Combo nướng",
          "retailVND": 279000,
          "priceBD": 10.74,
          "costBD": 5.69,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "foods",
      "name": "Quán ăn",
      "kind": "food",
      "dailyOrdersPerResident": 0.006,
      "demandPctPerPhase": 6.25e-06,
      "estimatedCostRatio": 0.52,
      "wageMultiplier": 1.1,
      "buildCostBD": 4000,
      "licenseCostBD": 320,
      "products": [
        {
          "id": "foods_01",
          "name": "Phở bò",
          "retailVND": 55000,
          "priceBD": 2.12,
          "costBD": 1.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_02",
          "name": "Phở gà",
          "retailVND": 48000,
          "priceBD": 1.85,
          "costBD": 0.96,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_03",
          "name": "Bún bò",
          "retailVND": 50000,
          "priceBD": 1.92,
          "costBD": 1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_04",
          "name": "Hủ tiếu",
          "retailVND": 45000,
          "priceBD": 1.73,
          "costBD": 0.9,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_05",
          "name": "Bún riêu",
          "retailVND": 42000,
          "priceBD": 1.62,
          "costBD": 0.84,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_06",
          "name": "Cơm tấm",
          "retailVND": 45000,
          "priceBD": 1.73,
          "costBD": 0.9,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_07",
          "name": "Cơm gà",
          "retailVND": 49000,
          "priceBD": 1.89,
          "costBD": 0.98,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_08",
          "name": "Cơm sườn",
          "retailVND": 55000,
          "priceBD": 2.12,
          "costBD": 1.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_09",
          "name": "Mì xào bò",
          "retailVND": 55000,
          "priceBD": 2.12,
          "costBD": 1.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_10",
          "name": "Bánh mì thịt",
          "retailVND": 25000,
          "priceBD": 0.96,
          "costBD": 0.5,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_11",
          "name": "Bánh mì trứng",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.44,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_12",
          "name": "Bún thịt nướng",
          "retailVND": 50000,
          "priceBD": 1.92,
          "costBD": 1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_13",
          "name": "Bún chả",
          "retailVND": 55000,
          "priceBD": 2.12,
          "costBD": 1.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_14",
          "name": "Xôi mặn",
          "retailVND": 25000,
          "priceBD": 0.96,
          "costBD": 0.5,
          "sourceConfidence": "estimate"
        },
        {
          "id": "foods_15",
          "name": "Cháo thịt bằm",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.7,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "vegan",
      "name": "Quán ăn chay",
      "kind": "food",
      "dailyOrdersPerResident": 0.0003,
      "demandPctPerPhase": 3.125e-07,
      "estimatedCostRatio": 0.44,
      "wageMultiplier": 1.02,
      "buildCostBD": 4000,
      "licenseCostBD": 320,
      "products": [
        {
          "id": "vegan_01",
          "name": "Cơm chay",
          "retailVND": 12000,
          "priceBD": 0.46,
          "costBD": 0.2,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_02",
          "name": "Bún chay",
          "retailVND": 17000,
          "priceBD": 0.65,
          "costBD": 0.29,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_03",
          "name": "Phở chay",
          "retailVND": 23000,
          "priceBD": 0.89,
          "costBD": 0.39,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_04",
          "name": "Bánh mì chay",
          "retailVND": 26000,
          "priceBD": 1.0,
          "costBD": 0.44,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_05",
          "name": "Đậu hũ sốt",
          "retailVND": 32000,
          "priceBD": 1.23,
          "costBD": 0.54,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_06",
          "name": "Rau củ xào",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.59,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_07",
          "name": "Nấm kho",
          "retailVND": 38000,
          "priceBD": 1.46,
          "costBD": 0.64,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_08",
          "name": "Canh rong biển",
          "retailVND": 40000,
          "priceBD": 1.54,
          "costBD": 0.68,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_09",
          "name": "Gỏi cuốn chay",
          "retailVND": 42000,
          "priceBD": 1.62,
          "costBD": 0.71,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_10",
          "name": "Miến chay",
          "retailVND": 44000,
          "priceBD": 1.69,
          "costBD": 0.74,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_11",
          "name": "Lẩu nấm",
          "retailVND": 47000,
          "priceBD": 1.81,
          "costBD": 0.8,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_12",
          "name": "Chả giò chay",
          "retailVND": 52000,
          "priceBD": 2.0,
          "costBD": 0.88,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_13",
          "name": "Bún Huế chay",
          "retailVND": 58000,
          "priceBD": 2.23,
          "costBD": 0.98,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_14",
          "name": "Cơm sen",
          "retailVND": 65000,
          "priceBD": 2.5,
          "costBD": 1.1,
          "sourceConfidence": "estimate"
        },
        {
          "id": "vegan_15",
          "name": "Gỏi ngó sen",
          "retailVND": 78000,
          "priceBD": 3.0,
          "costBD": 1.32,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "bakery",
      "name": "Tiệm bánh",
      "kind": "food",
      "dailyOrdersPerResident": 0.0015,
      "demandPctPerPhase": 1.5625e-06,
      "estimatedCostRatio": 0.44,
      "wageMultiplier": 0.96,
      "buildCostBD": 4200,
      "licenseCostBD": 336,
      "products": [
        {
          "id": "bakery_01",
          "name": "Bánh mì ngọt",
          "retailVND": 10000,
          "priceBD": 0.38,
          "costBD": 0.17,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_02",
          "name": "Bánh croissant",
          "retailVND": 14000,
          "priceBD": 0.54,
          "costBD": 0.24,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_03",
          "name": "Bánh su kem",
          "retailVND": 20000,
          "priceBD": 0.77,
          "costBD": 0.34,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_04",
          "name": "Bánh tart trứng",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.37,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_05",
          "name": "Bánh bông lan",
          "retailVND": 27000,
          "priceBD": 1.04,
          "costBD": 0.46,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_06",
          "name": "Bánh bông lan trứng muối",
          "retailVND": 30000,
          "priceBD": 1.15,
          "costBD": 0.51,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_07",
          "name": "Donut",
          "retailVND": 32000,
          "priceBD": 1.23,
          "costBD": 0.54,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_08",
          "name": "Bánh cupcake",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.59,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_09",
          "name": "Bánh mì phô mai",
          "retailVND": 36000,
          "priceBD": 1.39,
          "costBD": 0.61,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_10",
          "name": "Bánh sandwich",
          "retailVND": 37000,
          "priceBD": 1.42,
          "costBD": 0.62,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_11",
          "name": "Bánh quy",
          "retailVND": 41000,
          "priceBD": 1.58,
          "costBD": 0.7,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_12",
          "name": "Bánh flan",
          "retailVND": 45000,
          "priceBD": 1.73,
          "costBD": 0.76,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_13",
          "name": "Bánh mochi",
          "retailVND": 50000,
          "priceBD": 1.92,
          "costBD": 0.84,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_14",
          "name": "Bánh chuối",
          "retailVND": 56000,
          "priceBD": 2.16,
          "costBD": 0.95,
          "sourceConfidence": "estimate"
        },
        {
          "id": "bakery_15",
          "name": "Bánh tiramisu",
          "retailVND": 67000,
          "priceBD": 2.58,
          "costBD": 1.14,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "fastfood",
      "name": "Đồ ăn nhanh",
      "kind": "food",
      "dailyOrdersPerResident": 0.0018,
      "demandPctPerPhase": 1.875e-06,
      "estimatedCostRatio": 0.48,
      "wageMultiplier": 1.12,
      "buildCostBD": 6000,
      "licenseCostBD": 480,
      "products": [
        {
          "id": "fastfood_01",
          "name": "Burger bò",
          "retailVND": 16000,
          "priceBD": 0.62,
          "costBD": 0.3,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_02",
          "name": "Burger gà",
          "retailVND": 23000,
          "priceBD": 0.89,
          "costBD": 0.43,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_03",
          "name": "Burger cá",
          "retailVND": 32000,
          "priceBD": 1.23,
          "costBD": 0.59,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_04",
          "name": "Khoai tây chiên",
          "retailVND": 36000,
          "priceBD": 1.39,
          "costBD": 0.67,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_05",
          "name": "Gà rán",
          "retailVND": 44000,
          "priceBD": 1.69,
          "costBD": 0.81,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_06",
          "name": "Gà popcorn",
          "retailVND": 49000,
          "priceBD": 1.89,
          "costBD": 0.91,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_07",
          "name": "Xúc xích",
          "retailVND": 52000,
          "priceBD": 2.0,
          "costBD": 0.96,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_08",
          "name": "Hotdog",
          "retailVND": 56000,
          "priceBD": 2.16,
          "costBD": 1.04,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_09",
          "name": "Sandwich gà",
          "retailVND": 58000,
          "priceBD": 2.23,
          "costBD": 1.07,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_10",
          "name": "Sandwich trứng",
          "retailVND": 60000,
          "priceBD": 2.31,
          "costBD": 1.11,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_11",
          "name": "Pizza mini",
          "retailVND": 66000,
          "priceBD": 2.54,
          "costBD": 1.22,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_12",
          "name": "Cơm gà rán",
          "retailVND": 72000,
          "priceBD": 2.77,
          "costBD": 1.33,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_13",
          "name": "Nugget",
          "retailVND": 80000,
          "priceBD": 3.08,
          "costBD": 1.48,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_14",
          "name": "Gà sốt cay",
          "retailVND": 90000,
          "priceBD": 3.46,
          "costBD": 1.66,
          "sourceConfidence": "estimate"
        },
        {
          "id": "fastfood_15",
          "name": "Combo burger",
          "retailVND": 108000,
          "priceBD": 4.16,
          "costBD": 2.0,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "photography",
      "name": "Chụp ảnh & in ảnh",
      "kind": "service",
      "dailyOrdersPerResident": 4.8e-05,
      "demandPctPerPhase": 5e-08,
      "estimatedCostRatio": 0.25,
      "wageMultiplier": 1.14,
      "buildCostBD": 6700,
      "licenseCostBD": 536,
      "products": [
        {
          "id": "photography_01",
          "name": "Ảnh thẻ",
          "retailVND": 62000,
          "priceBD": 2.39,
          "costBD": 0.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_02",
          "name": "Ảnh gia đình",
          "retailVND": 88000,
          "priceBD": 3.39,
          "costBD": 0.85,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_03",
          "name": "Ảnh chân dung",
          "retailVND": 121000,
          "priceBD": 4.66,
          "costBD": 1.17,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_04",
          "name": "Ảnh sản phẩm",
          "retailVND": 136000,
          "priceBD": 5.23,
          "costBD": 1.31,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_05",
          "name": "Ảnh cưới cơ bản",
          "retailVND": 165000,
          "priceBD": 6.35,
          "costBD": 1.59,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_06",
          "name": "Chụp ngoại cảnh",
          "retailVND": 185000,
          "priceBD": 7.12,
          "costBD": 1.78,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_07",
          "name": "In ảnh 10x15",
          "retailVND": 198000,
          "priceBD": 7.62,
          "costBD": 1.91,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_08",
          "name": "In ảnh A4",
          "retailVND": 211000,
          "priceBD": 8.12,
          "costBD": 2.03,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_09",
          "name": "In ảnh A3",
          "retailVND": 220000,
          "priceBD": 8.47,
          "costBD": 2.12,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_10",
          "name": "Chỉnh màu",
          "retailVND": 229000,
          "priceBD": 8.81,
          "costBD": 2.2,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_11",
          "name": "Ảnh hồ sơ",
          "retailVND": 249000,
          "priceBD": 9.58,
          "costBD": 2.4,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_12",
          "name": "Ảnh em bé",
          "retailVND": 275000,
          "priceBD": 10.59,
          "costBD": 2.65,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_13",
          "name": "Ảnh kỷ yếu",
          "retailVND": 304000,
          "priceBD": 11.7,
          "costBD": 2.92,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_14",
          "name": "Ảnh sự kiện",
          "retailVND": 341000,
          "priceBD": 13.13,
          "costBD": 3.28,
          "sourceConfidence": "estimate"
        },
        {
          "id": "photography_15",
          "name": "Thuê studio",
          "retailVND": 409000,
          "priceBD": 15.74,
          "costBD": 3.94,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "motor",
      "name": "Dịch vụ sửa xe",
      "kind": "service",
      "dailyOrdersPerResident": 0.0002,
      "demandPctPerPhase": 2.08333e-07,
      "estimatedCostRatio": 0.49,
      "wageMultiplier": 1.18,
      "buildCostBD": 3800,
      "licenseCostBD": 304,
      "products": [
        {
          "id": "motor_01",
          "name": "Rửa xe máy",
          "retailVND": 30000,
          "priceBD": 1.15,
          "costBD": 0.57,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "motor_02",
          "name": "Rửa xe tay ga",
          "retailVND": 40000,
          "priceBD": 1.54,
          "costBD": 0.75,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_03",
          "name": "Thay nhớt xe số",
          "retailVND": 120000,
          "priceBD": 4.62,
          "costBD": 2.26,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "motor_04",
          "name": "Thay nhớt xe ga",
          "retailVND": 180000,
          "priceBD": 6.93,
          "costBD": 3.39,
          "sourceConfidence": "market_reference"
        },
        {
          "id": "motor_05",
          "name": "Thay nhớt láp",
          "retailVND": 90000,
          "priceBD": 3.46,
          "costBD": 1.7,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_06",
          "name": "Vá lốp xe",
          "retailVND": 40000,
          "priceBD": 1.54,
          "costBD": 0.75,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_07",
          "name": "Vệ sinh bugi",
          "retailVND": 30000,
          "priceBD": 1.15,
          "costBD": 0.57,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_08",
          "name": "Thay bugi",
          "retailVND": 85000,
          "priceBD": 3.27,
          "costBD": 1.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_09",
          "name": "Thay bố thắng",
          "retailVND": 180000,
          "priceBD": 6.93,
          "costBD": 3.39,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_10",
          "name": "Căng chỉnh sên",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.66,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_11",
          "name": "Vệ sinh nồi xe ga",
          "retailVND": 300000,
          "priceBD": 11.55,
          "costBD": 5.66,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_12",
          "name": "Thay lọc gió",
          "retailVND": 110000,
          "priceBD": 4.23,
          "costBD": 2.07,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_13",
          "name": "Bảo dưỡng cơ bản",
          "retailVND": 350000,
          "priceBD": 13.47,
          "costBD": 6.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_14",
          "name": "Sửa phanh",
          "retailVND": 250000,
          "priceBD": 9.62,
          "costBD": 4.72,
          "sourceConfidence": "estimate"
        },
        {
          "id": "motor_15",
          "name": "Bảo dưỡng tổng quát",
          "retailVND": 650000,
          "priceBD": 25.02,
          "costBD": 12.26,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "laundry",
      "name": "Giặt ủi",
      "kind": "service",
      "dailyOrdersPerResident": 0.0003,
      "demandPctPerPhase": 3.125e-07,
      "estimatedCostRatio": 0.43,
      "wageMultiplier": 0.99,
      "buildCostBD": 4500,
      "licenseCostBD": 360,
      "products": [
        {
          "id": "laundry_01",
          "name": "Giặt quần áo kg",
          "retailVND": 10000,
          "priceBD": 0.38,
          "costBD": 0.16,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_02",
          "name": "Sấy kg",
          "retailVND": 14000,
          "priceBD": 0.54,
          "costBD": 0.23,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_03",
          "name": "Giặt chăn",
          "retailVND": 19000,
          "priceBD": 0.73,
          "costBD": 0.31,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_04",
          "name": "Giặt ga",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.37,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_05",
          "name": "Giặt rèm",
          "retailVND": 26000,
          "priceBD": 1.0,
          "costBD": 0.43,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_06",
          "name": "Ủi áo sơ mi",
          "retailVND": 29000,
          "priceBD": 1.12,
          "costBD": 0.48,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_07",
          "name": "Ủi quần",
          "retailVND": 32000,
          "priceBD": 1.23,
          "costBD": 0.53,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_08",
          "name": "Giặt khô",
          "retailVND": 34000,
          "priceBD": 1.31,
          "costBD": 0.56,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_09",
          "name": "Giặt giày",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.58,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_10",
          "name": "Giặt gấu bông",
          "retailVND": 36000,
          "priceBD": 1.39,
          "costBD": 0.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_11",
          "name": "Vệ sinh túi",
          "retailVND": 40000,
          "priceBD": 1.54,
          "costBD": 0.66,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_12",
          "name": "Giặt thảm",
          "retailVND": 44000,
          "priceBD": 1.69,
          "costBD": 0.73,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_13",
          "name": "Giặt áo khoác",
          "retailVND": 48000,
          "priceBD": 1.85,
          "costBD": 0.8,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_14",
          "name": "Giao nhận",
          "retailVND": 54000,
          "priceBD": 2.08,
          "costBD": 0.89,
          "sourceConfidence": "estimate"
        },
        {
          "id": "laundry_15",
          "name": "Vệ sinh gối",
          "retailVND": 65000,
          "priceBD": 2.5,
          "costBD": 1.07,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "hotel",
      "name": "Khách sạn & nhà nghỉ",
      "kind": "service",
      "dailyOrdersPerResident": 3.5e-05,
      "demandPctPerPhase": 3.6458e-08,
      "estimatedCostRatio": 0.21,
      "wageMultiplier": 1.2,
      "buildCostBD": 17000,
      "licenseCostBD": 1360,
      "products": [
        {
          "id": "hotel_01",
          "name": "Phòng đơn",
          "retailVND": 126000,
          "priceBD": 4.85,
          "costBD": 1.02,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_02",
          "name": "Phòng đôi",
          "retailVND": 180000,
          "priceBD": 6.93,
          "costBD": 1.46,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_03",
          "name": "Phòng gia đình",
          "retailVND": 248000,
          "priceBD": 9.55,
          "costBD": 2.01,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_04",
          "name": "Phòng VIP",
          "retailVND": 279000,
          "priceBD": 10.74,
          "costBD": 2.26,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_05",
          "name": "Phòng suite",
          "retailVND": 338000,
          "priceBD": 13.01,
          "costBD": 2.73,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_06",
          "name": "Phòng theo giờ",
          "retailVND": 378000,
          "priceBD": 14.55,
          "costBD": 3.06,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_07",
          "name": "Phòng ngày",
          "retailVND": 405000,
          "priceBD": 15.59,
          "costBD": 3.27,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_08",
          "name": "Phòng có ban công",
          "retailVND": 432000,
          "priceBD": 16.63,
          "costBD": 3.49,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_09",
          "name": "Phòng view hồ",
          "retailVND": 450000,
          "priceBD": 17.32,
          "costBD": 3.64,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_10",
          "name": "Phòng view vườn",
          "retailVND": 468000,
          "priceBD": 18.01,
          "costBD": 3.78,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_11",
          "name": "Dịch vụ giặt",
          "retailVND": 508000,
          "priceBD": 19.55,
          "costBD": 4.11,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_12",
          "name": "Ăn sáng",
          "retailVND": 562000,
          "priceBD": 21.63,
          "costBD": 4.54,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_13",
          "name": "Đưa đón",
          "retailVND": 621000,
          "priceBD": 23.9,
          "costBD": 5.02,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_14",
          "name": "Phòng họp",
          "retailVND": 698000,
          "priceBD": 26.87,
          "costBD": 5.64,
          "sourceConfidence": "estimate"
        },
        {
          "id": "hotel_15",
          "name": "Gói nghỉ cuối tuần",
          "retailVND": 837000,
          "priceBD": 32.22,
          "costBD": 6.77,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "gym",
      "name": "Phòng gym & thể thao",
      "kind": "service",
      "dailyOrdersPerResident": 8e-05,
      "demandPctPerPhase": 8.3333e-08,
      "estimatedCostRatio": 0.22,
      "wageMultiplier": 1.08,
      "buildCostBD": 11000,
      "licenseCostBD": 880,
      "products": [
        {
          "id": "gym_01",
          "name": "Vé ngày",
          "retailVND": 70000,
          "priceBD": 2.69,
          "costBD": 0.59,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_02",
          "name": "Vé tuần",
          "retailVND": 100000,
          "priceBD": 3.85,
          "costBD": 0.85,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_03",
          "name": "Vé tháng",
          "retailVND": 138000,
          "priceBD": 5.31,
          "costBD": 1.17,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_04",
          "name": "HLV cá nhân buổi",
          "retailVND": 155000,
          "priceBD": 5.97,
          "costBD": 1.31,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_05",
          "name": "Lớp yoga",
          "retailVND": 188000,
          "priceBD": 7.24,
          "costBD": 1.59,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_06",
          "name": "Lớp zumba",
          "retailVND": 210000,
          "priceBD": 8.08,
          "costBD": 1.78,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_07",
          "name": "Lớp boxing",
          "retailVND": 225000,
          "priceBD": 8.66,
          "costBD": 1.91,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_08",
          "name": "Lớp pilates",
          "retailVND": 240000,
          "priceBD": 9.24,
          "costBD": 2.03,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_09",
          "name": "Lớp spinning",
          "retailVND": 250000,
          "priceBD": 9.62,
          "costBD": 2.12,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_10",
          "name": "Massage thể thao",
          "retailVND": 260000,
          "priceBD": 10.01,
          "costBD": 2.2,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_11",
          "name": "Tập thử",
          "retailVND": 282000,
          "priceBD": 10.85,
          "costBD": 2.39,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_12",
          "name": "Lớp nhóm",
          "retailVND": 312000,
          "priceBD": 12.01,
          "costBD": 2.64,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_13",
          "name": "Dinh dưỡng",
          "retailVND": 345000,
          "priceBD": 13.28,
          "costBD": 2.92,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_14",
          "name": "Lớp giãn cơ",
          "retailVND": 388000,
          "priceBD": 14.93,
          "costBD": 3.28,
          "sourceConfidence": "estimate"
        },
        {
          "id": "gym_15",
          "name": "Vé bơi",
          "retailVND": 465000,
          "priceBD": 17.9,
          "costBD": 3.94,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "cinema",
      "name": "Rạp chiếu phim tư nhân",
      "kind": "service",
      "dailyOrdersPerResident": 0.0001,
      "demandPctPerPhase": 1.04167e-07,
      "estimatedCostRatio": 0.28,
      "wageMultiplier": 1.16,
      "buildCostBD": 17000,
      "licenseCostBD": 1360,
      "products": [
        {
          "id": "cinema_01",
          "name": "Vé 2D thường",
          "retailVND": 27000,
          "priceBD": 1.04,
          "costBD": 0.29,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_02",
          "name": "Vé 2D VIP",
          "retailVND": 38000,
          "priceBD": 1.46,
          "costBD": 0.41,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_03",
          "name": "Vé 3D",
          "retailVND": 52000,
          "priceBD": 2.0,
          "costBD": 0.56,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_04",
          "name": "Vé IMAX",
          "retailVND": 59000,
          "priceBD": 2.27,
          "costBD": 0.64,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_05",
          "name": "Vé đôi",
          "retailVND": 71000,
          "priceBD": 2.73,
          "costBD": 0.76,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_06",
          "name": "Vé trẻ em",
          "retailVND": 80000,
          "priceBD": 3.08,
          "costBD": 0.86,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_07",
          "name": "Vé suất sáng",
          "retailVND": 86000,
          "priceBD": 3.31,
          "costBD": 0.93,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_08",
          "name": "Vé suất khuya",
          "retailVND": 91000,
          "priceBD": 3.5,
          "costBD": 0.98,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_09",
          "name": "Combo bắp nước",
          "retailVND": 95000,
          "priceBD": 3.66,
          "costBD": 1.02,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_10",
          "name": "Bắp lớn",
          "retailVND": 99000,
          "priceBD": 3.81,
          "costBD": 1.07,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_11",
          "name": "Nước lớn",
          "retailVND": 107000,
          "priceBD": 4.12,
          "costBD": 1.15,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_12",
          "name": "Combo đôi",
          "retailVND": 119000,
          "priceBD": 4.58,
          "costBD": 1.28,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_13",
          "name": "Vé ngày lễ",
          "retailVND": 131000,
          "priceBD": 5.04,
          "costBD": 1.41,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_14",
          "name": "Vé phim đặc biệt",
          "retailVND": 147000,
          "priceBD": 5.66,
          "costBD": 1.58,
          "sourceConfidence": "estimate"
        },
        {
          "id": "cinema_15",
          "name": "Vé phòng riêng",
          "retailVND": 177000,
          "priceBD": 6.81,
          "costBD": 1.91,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "carwash",
      "name": "Rửa xe & detailing",
      "kind": "service",
      "dailyOrdersPerResident": 0.00028,
      "demandPctPerPhase": 2.91667e-07,
      "estimatedCostRatio": 0.37,
      "wageMultiplier": 1.06,
      "buildCostBD": 5600,
      "licenseCostBD": 448,
      "products": [
        {
          "id": "carwash_01",
          "name": "Rửa xe máy",
          "retailVND": 31000,
          "priceBD": 1.19,
          "costBD": 0.44,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_02",
          "name": "Rửa xe tay ga",
          "retailVND": 44000,
          "priceBD": 1.69,
          "costBD": 0.63,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_03",
          "name": "Rửa ô tô nhỏ",
          "retailVND": 61000,
          "priceBD": 2.35,
          "costBD": 0.87,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_04",
          "name": "Rửa SUV",
          "retailVND": 68000,
          "priceBD": 2.62,
          "costBD": 0.97,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_05",
          "name": "Vệ sinh nội thất",
          "retailVND": 82000,
          "priceBD": 3.16,
          "costBD": 1.17,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_06",
          "name": "Hút bụi",
          "retailVND": 92000,
          "priceBD": 3.54,
          "costBD": 1.31,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_07",
          "name": "Đánh bóng",
          "retailVND": 99000,
          "priceBD": 3.81,
          "costBD": 1.41,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_08",
          "name": "Phủ bóng",
          "retailVND": 106000,
          "priceBD": 4.08,
          "costBD": 1.51,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_09",
          "name": "Vệ sinh khoang máy",
          "retailVND": 110000,
          "priceBD": 4.23,
          "costBD": 1.57,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_10",
          "name": "Rửa gầm",
          "retailVND": 114000,
          "priceBD": 4.39,
          "costBD": 1.62,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_11",
          "name": "Tẩy nhựa đường",
          "retailVND": 124000,
          "priceBD": 4.77,
          "costBD": 1.76,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_12",
          "name": "Vệ sinh mâm",
          "retailVND": 138000,
          "priceBD": 5.31,
          "costBD": 1.96,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_13",
          "name": "Vệ sinh ghế",
          "retailVND": 152000,
          "priceBD": 5.85,
          "costBD": 2.16,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_14",
          "name": "Rửa xe tải",
          "retailVND": 170000,
          "priceBD": 6.54,
          "costBD": 2.42,
          "sourceConfidence": "estimate"
        },
        {
          "id": "carwash_15",
          "name": "Combo chăm sóc",
          "retailVND": 205000,
          "priceBD": 7.89,
          "costBD": 2.92,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "repairtech",
      "name": "Sửa điện tử",
      "kind": "service",
      "dailyOrdersPerResident": 8e-05,
      "demandPctPerPhase": 8.3333e-08,
      "estimatedCostRatio": 0.42,
      "wageMultiplier": 1.23,
      "buildCostBD": 9000,
      "licenseCostBD": 720,
      "products": [
        {
          "id": "repairtech_01",
          "name": "Sửa điện thoại",
          "retailVND": 50000,
          "priceBD": 1.92,
          "costBD": 0.81,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_02",
          "name": "Thay màn hình",
          "retailVND": 72000,
          "priceBD": 2.77,
          "costBD": 1.16,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_03",
          "name": "Thay pin",
          "retailVND": 99000,
          "priceBD": 3.81,
          "costBD": 1.6,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_04",
          "name": "Sửa cổng sạc",
          "retailVND": 112000,
          "priceBD": 4.31,
          "costBD": 1.81,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_05",
          "name": "Sửa máy tính",
          "retailVND": 135000,
          "priceBD": 5.2,
          "costBD": 2.18,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_06",
          "name": "Cài phần mềm",
          "retailVND": 151000,
          "priceBD": 5.81,
          "costBD": 2.44,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_07",
          "name": "Sửa laptop",
          "retailVND": 162000,
          "priceBD": 6.24,
          "costBD": 2.62,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_08",
          "name": "Sửa nguồn",
          "retailVND": 173000,
          "priceBD": 6.66,
          "costBD": 2.8,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_09",
          "name": "Thay bàn phím",
          "retailVND": 180000,
          "priceBD": 6.93,
          "costBD": 2.91,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_10",
          "name": "Nâng SSD",
          "retailVND": 187000,
          "priceBD": 7.2,
          "costBD": 3.02,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_11",
          "name": "Sửa tivi",
          "retailVND": 203000,
          "priceBD": 7.81,
          "costBD": 3.28,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_12",
          "name": "Sửa loa",
          "retailVND": 225000,
          "priceBD": 8.66,
          "costBD": 3.64,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_13",
          "name": "Vệ sinh laptop",
          "retailVND": 248000,
          "priceBD": 9.55,
          "costBD": 4.01,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_14",
          "name": "Sửa wifi",
          "retailVND": 279000,
          "priceBD": 10.74,
          "costBD": 4.51,
          "sourceConfidence": "estimate"
        },
        {
          "id": "repairtech_15",
          "name": "Khôi phục dữ liệu",
          "retailVND": 335000,
          "priceBD": 12.89,
          "costBD": 5.41,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "beauty",
      "name": "Tóc & chăm sóc",
      "kind": "service",
      "dailyOrdersPerResident": 0.00032,
      "demandPctPerPhase": 3.33333e-07,
      "estimatedCostRatio": 0.35,
      "wageMultiplier": 1.08,
      "buildCostBD": 3500,
      "licenseCostBD": 280,
      "products": [
        {
          "id": "beauty_01",
          "name": "Cắt tóc nam",
          "retailVND": 70000,
          "priceBD": 2.69,
          "costBD": 0.94,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_02",
          "name": "Cắt tóc nữ",
          "retailVND": 120000,
          "priceBD": 4.62,
          "costBD": 1.62,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_03",
          "name": "Gội đầu cơ bản",
          "retailVND": 50000,
          "priceBD": 1.92,
          "costBD": 0.67,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_04",
          "name": "Gội đầu dưỡng sinh",
          "retailVND": 199000,
          "priceBD": 7.66,
          "costBD": 2.68,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_05",
          "name": "Sấy tạo kiểu",
          "retailVND": 55000,
          "priceBD": 2.12,
          "costBD": 0.74,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_06",
          "name": "Uốn tóc nam",
          "retailVND": 220000,
          "priceBD": 8.47,
          "costBD": 2.96,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_07",
          "name": "Uốn tóc nữ",
          "retailVND": 450000,
          "priceBD": 17.32,
          "costBD": 6.06,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_08",
          "name": "Duỗi tóc",
          "retailVND": 400000,
          "priceBD": 15.4,
          "costBD": 5.39,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_09",
          "name": "Nhuộm tóc",
          "retailVND": 450000,
          "priceBD": 17.32,
          "costBD": 6.06,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_10",
          "name": "Phục hồi tóc",
          "retailVND": 350000,
          "priceBD": 13.47,
          "costBD": 4.72,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_11",
          "name": "Ủ dưỡng tóc",
          "retailVND": 180000,
          "priceBD": 6.93,
          "costBD": 2.42,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_12",
          "name": "Chăm sóc da cơ bản",
          "retailVND": 250000,
          "priceBD": 9.62,
          "costBD": 3.37,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_13",
          "name": "Massage cổ vai",
          "retailVND": 180000,
          "priceBD": 6.93,
          "costBD": 2.42,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_14",
          "name": "Tạo kiểu tóc dự tiệc",
          "retailVND": 300000,
          "priceBD": 11.55,
          "costBD": 4.04,
          "sourceConfidence": "estimate"
        },
        {
          "id": "beauty_15",
          "name": "Trị liệu da đầu",
          "retailVND": 499000,
          "priceBD": 19.21,
          "costBD": 6.72,
          "sourceConfidence": "estimate"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "prototype_market_coverage_estimate"
    },
    {
      "id": "apartment_property",
      "name": "Kinh doanh chung cư",
      "kind": "realestate",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.65,
      "wageMultiplier": 1.0,
      "buildCostBD": 90000,
      "licenseCostBD": 7200,
      "products": [
        {
          "id": "apartment_property_01",
          "name": "Studio 25m2",
          "retailVND": null,
          "priceBD": 5500,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_02",
          "name": "Studio 35m2",
          "retailVND": null,
          "priceBD": 6220,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_03",
          "name": "Căn 1 phòng ngủ",
          "retailVND": null,
          "priceBD": 6940,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_04",
          "name": "Căn 2 phòng ngủ",
          "retailVND": null,
          "priceBD": 7660,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_05",
          "name": "Căn 3 phòng ngủ",
          "retailVND": null,
          "priceBD": 8380,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_06",
          "name": "Căn góc",
          "retailVND": null,
          "priceBD": 9100,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_07",
          "name": "Căn tầng thấp",
          "retailVND": null,
          "priceBD": 9820,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_08",
          "name": "Căn tầng trung",
          "retailVND": null,
          "priceBD": 10540,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_09",
          "name": "Căn tầng cao",
          "retailVND": null,
          "priceBD": 11260,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_10",
          "name": "Căn view hồ",
          "retailVND": null,
          "priceBD": 11980,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_11",
          "name": "Căn view công viên",
          "retailVND": null,
          "priceBD": 12700,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_12",
          "name": "Căn duplex",
          "retailVND": null,
          "priceBD": 13420,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_13",
          "name": "Căn penthouse",
          "retailVND": null,
          "priceBD": 14140,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_14",
          "name": "Căn thương mại",
          "retailVND": null,
          "priceBD": 14860,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "apartment_property_15",
          "name": "Căn cao cấp",
          "retailVND": null,
          "priceBD": 15580,
          "costBD": 0,
          "sourceConfidence": "simulation"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "house_property",
      "name": "Kinh doanh nhà ở",
      "kind": "realestate",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.72,
      "wageMultiplier": 1.0,
      "buildCostBD": 32000,
      "licenseCostBD": 2560,
      "products": [
        {
          "id": "house_property_01",
          "name": "Nhà cấp 4 nhỏ",
          "retailVND": null,
          "priceBD": 55000,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_02",
          "name": "Nhà cấp 4 lớn",
          "retailVND": null,
          "priceBD": 61200,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_03",
          "name": "Nhà phố 1 tầng",
          "retailVND": null,
          "priceBD": 67400,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_04",
          "name": "Nhà phố 2 tầng",
          "retailVND": null,
          "priceBD": 73600,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_05",
          "name": "Nhà phố 3 tầng",
          "retailVND": null,
          "priceBD": 79800,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_06",
          "name": "Nhà mặt tiền",
          "retailVND": null,
          "priceBD": 86000,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_07",
          "name": "Nhà hẻm",
          "retailVND": null,
          "priceBD": 92200,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_08",
          "name": "Nhà sân vườn",
          "retailVND": null,
          "priceBD": 98400,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_09",
          "name": "Nhà 2 phòng ngủ",
          "retailVND": null,
          "priceBD": 104600,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_10",
          "name": "Nhà 3 phòng ngủ",
          "retailVND": null,
          "priceBD": 110800,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_11",
          "name": "Nhà 4 phòng ngủ",
          "retailVND": null,
          "priceBD": 117000,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_12",
          "name": "Nhà lắp ghép",
          "retailVND": null,
          "priceBD": 123200,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_13",
          "name": "Nhà liền kề",
          "retailVND": null,
          "priceBD": 129400,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_14",
          "name": "Nhà góc phố",
          "retailVND": null,
          "priceBD": 135600,
          "costBD": 0,
          "sourceConfidence": "simulation"
        },
        {
          "id": "house_property_15",
          "name": "Biệt thự mini",
          "retailVND": null,
          "priceBD": 141800,
          "costBD": 0,
          "sourceConfidence": "simulation"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "snack_factory",
      "name": "Nhà máy bánh kẹo",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.67,
      "wageMultiplier": 1.03,
      "buildCostBD": 26000,
      "licenseCostBD": 2080,
      "products": [
        {
          "id": "snack_factory_01",
          "name": "Bánh quy",
          "retailVND": 7000,
          "priceBD": 0.27,
          "costBD": 0.18,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 100,
          "unitProfitBD": 0.09,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_02",
          "name": "Bánh bông lan",
          "retailVND": 10000,
          "priceBD": 0.38,
          "costBD": 0.25,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 96,
          "unitProfitBD": 0.13,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_03",
          "name": "Bánh xốp",
          "retailVND": 13000,
          "priceBD": 0.5,
          "costBD": 0.34,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 93,
          "unitProfitBD": 0.16,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_04",
          "name": "Bánh gạo",
          "retailVND": 15000,
          "priceBD": 0.58,
          "costBD": 0.39,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 89,
          "unitProfitBD": 0.19,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_05",
          "name": "Snack khoai tây",
          "retailVND": 18000,
          "priceBD": 0.69,
          "costBD": 0.46,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 85,
          "unitProfitBD": 0.23,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_06",
          "name": "Snack ngô",
          "retailVND": 20000,
          "priceBD": 0.77,
          "costBD": 0.52,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 81,
          "unitProfitBD": 0.25,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_07",
          "name": "Kẹo dẻo",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.57,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 78,
          "unitProfitBD": 0.28,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_08",
          "name": "Kẹo cứng",
          "retailVND": 23000,
          "priceBD": 0.89,
          "costBD": 0.6,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 74,
          "unitProfitBD": 0.29,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_09",
          "name": "Socola",
          "retailVND": 24000,
          "priceBD": 0.92,
          "costBD": 0.62,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 70,
          "unitProfitBD": 0.3,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_10",
          "name": "Bánh mì đóng gói",
          "retailVND": 25000,
          "priceBD": 0.96,
          "costBD": 0.64,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 67,
          "unitProfitBD": 0.32,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_11",
          "name": "Bánh cuộn",
          "retailVND": 27000,
          "priceBD": 1.04,
          "costBD": 0.7,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 63,
          "unitProfitBD": 0.34,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_12",
          "name": "Bánh trung thu",
          "retailVND": 30000,
          "priceBD": 1.15,
          "costBD": 0.77,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 59,
          "unitProfitBD": 0.38,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_13",
          "name": "Kẹo sữa",
          "retailVND": 33000,
          "priceBD": 1.27,
          "costBD": 0.85,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 55,
          "unitProfitBD": 0.42,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_14",
          "name": "Bánh que",
          "retailVND": 37000,
          "priceBD": 1.42,
          "costBD": 0.95,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 52,
          "unitProfitBD": 0.47,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "snack_factory_15",
          "name": "Bánh dừa",
          "retailVND": 45000,
          "priceBD": 1.73,
          "costBD": 1.16,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 48,
          "unitProfitBD": 0.57,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "metal_factory",
      "name": "Nhà máy cơ khí",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.7,
      "wageMultiplier": 1.27,
      "buildCostBD": 33000,
      "licenseCostBD": 2640,
      "products": [
        {
          "id": "metal_factory_01",
          "name": "Ốc vít",
          "retailVND": 50000,
          "priceBD": 1.92,
          "costBD": 1.34,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 24,
          "unitProfitBD": 0.58,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_02",
          "name": "Bu lông",
          "retailVND": 72000,
          "priceBD": 2.77,
          "costBD": 1.94,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 23,
          "unitProfitBD": 0.83,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_03",
          "name": "Đai ốc",
          "retailVND": 99000,
          "priceBD": 3.81,
          "costBD": 2.67,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 22,
          "unitProfitBD": 1.14,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_04",
          "name": "Bản lề",
          "retailVND": 112000,
          "priceBD": 4.31,
          "costBD": 3.02,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 21,
          "unitProfitBD": 1.29,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_05",
          "name": "Giá treo",
          "retailVND": 135000,
          "priceBD": 5.2,
          "costBD": 3.64,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 20,
          "unitProfitBD": 1.56,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_06",
          "name": "Khung sắt",
          "retailVND": 151000,
          "priceBD": 5.81,
          "costBD": 4.07,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 19,
          "unitProfitBD": 1.74,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_07",
          "name": "Cửa sắt",
          "retailVND": 162000,
          "priceBD": 6.24,
          "costBD": 4.37,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 18,
          "unitProfitBD": 1.87,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_08",
          "name": "Lưới thép",
          "retailVND": 173000,
          "priceBD": 6.66,
          "costBD": 4.66,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 16,
          "unitProfitBD": 2.0,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_09",
          "name": "Chi tiết tiện",
          "retailVND": 180000,
          "priceBD": 6.93,
          "costBD": 4.85,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 15,
          "unitProfitBD": 2.08,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_10",
          "name": "Bánh răng",
          "retailVND": 187000,
          "priceBD": 7.2,
          "costBD": 5.04,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 14,
          "unitProfitBD": 2.16,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_11",
          "name": "Trục thép",
          "retailVND": 203000,
          "priceBD": 7.81,
          "costBD": 5.47,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 13,
          "unitProfitBD": 2.34,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_12",
          "name": "Lan can",
          "retailVND": 225000,
          "priceBD": 8.66,
          "costBD": 6.06,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 12,
          "unitProfitBD": 2.6,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_13",
          "name": "Giàn thép",
          "retailVND": 248000,
          "priceBD": 9.55,
          "costBD": 6.69,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 11,
          "unitProfitBD": 2.86,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_14",
          "name": "Khóa cửa",
          "retailVND": 279000,
          "priceBD": 10.74,
          "costBD": 7.52,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 10,
          "unitProfitBD": 3.22,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "metal_factory_15",
          "name": "Tấm inox",
          "retailVND": 335000,
          "priceBD": 12.89,
          "costBD": 9.02,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 9,
          "unitProfitBD": 3.87,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "textile_factory",
      "name": "Nhà máy dệt",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.72,
      "wageMultiplier": 1.14,
      "buildCostBD": 28000,
      "licenseCostBD": 2240,
      "products": [
        {
          "id": "textile_factory_01",
          "name": "Vải cotton",
          "retailVND": 24000,
          "priceBD": 0.92,
          "costBD": 0.66,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 38,
          "unitProfitBD": 0.26,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_02",
          "name": "Vải denim",
          "retailVND": 34000,
          "priceBD": 1.31,
          "costBD": 0.94,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 36,
          "unitProfitBD": 0.37,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_03",
          "name": "Vải kaki",
          "retailVND": 47000,
          "priceBD": 1.81,
          "costBD": 1.3,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 34,
          "unitProfitBD": 0.51,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_04",
          "name": "Vải thun",
          "retailVND": 53000,
          "priceBD": 2.04,
          "costBD": 1.47,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 33,
          "unitProfitBD": 0.57,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_05",
          "name": "Vải lụa",
          "retailVND": 64000,
          "priceBD": 2.46,
          "costBD": 1.77,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 31,
          "unitProfitBD": 0.69,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_06",
          "name": "Vải polyester",
          "retailVND": 72000,
          "priceBD": 2.77,
          "costBD": 1.99,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 29,
          "unitProfitBD": 0.78,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_07",
          "name": "Khăn cotton",
          "retailVND": 77000,
          "priceBD": 2.96,
          "costBD": 2.13,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 27,
          "unitProfitBD": 0.83,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_08",
          "name": "Khăn tắm",
          "retailVND": 83000,
          "priceBD": 3.19,
          "costBD": 2.3,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 26,
          "unitProfitBD": 0.89,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_09",
          "name": "Ga trải giường",
          "retailVND": 86000,
          "priceBD": 3.31,
          "costBD": 2.38,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 24,
          "unitProfitBD": 0.93,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_10",
          "name": "Chăn mỏng",
          "retailVND": 89000,
          "priceBD": 3.43,
          "costBD": 2.47,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 22,
          "unitProfitBD": 0.96,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_11",
          "name": "Rèm cửa",
          "retailVND": 97000,
          "priceBD": 3.73,
          "costBD": 2.69,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 20,
          "unitProfitBD": 1.04,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_12",
          "name": "Vải nỉ",
          "retailVND": 108000,
          "priceBD": 4.16,
          "costBD": 3.0,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 18,
          "unitProfitBD": 1.16,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_13",
          "name": "Vải pha",
          "retailVND": 119000,
          "priceBD": 4.58,
          "costBD": 3.3,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 17,
          "unitProfitBD": 1.28,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_14",
          "name": "Vải chống thấm",
          "retailVND": 133000,
          "priceBD": 5.12,
          "costBD": 3.69,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 15,
          "unitProfitBD": 1.43,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "textile_factory_15",
          "name": "Vải đồng phục",
          "retailVND": 160000,
          "priceBD": 6.16,
          "costBD": 4.44,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 13,
          "unitProfitBD": 1.72,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "household_factory",
      "name": "Nhà máy gia dụng",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.76,
      "wageMultiplier": 1.22,
      "buildCostBD": 38000,
      "licenseCostBD": 3040,
      "products": [
        {
          "id": "household_factory_01",
          "name": "Nồi nhôm",
          "retailVND": 56000,
          "priceBD": 2.16,
          "costBD": 1.64,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 23,
          "unitProfitBD": 0.52,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_02",
          "name": "Nồi inox",
          "retailVND": 80000,
          "priceBD": 3.08,
          "costBD": 2.34,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 22,
          "unitProfitBD": 0.74,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_03",
          "name": "Chảo",
          "retailVND": 110000,
          "priceBD": 4.23,
          "costBD": 3.21,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 21,
          "unitProfitBD": 1.02,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_04",
          "name": "Ấm nước",
          "retailVND": 124000,
          "priceBD": 4.77,
          "costBD": 3.63,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 20,
          "unitProfitBD": 1.14,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_05",
          "name": "Bình giữ nhiệt",
          "retailVND": 150000,
          "priceBD": 5.77,
          "costBD": 4.39,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 19,
          "unitProfitBD": 1.38,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_06",
          "name": "Hộp cơm",
          "retailVND": 168000,
          "priceBD": 6.47,
          "costBD": 4.92,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 18,
          "unitProfitBD": 1.55,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_07",
          "name": "Rổ nhựa",
          "retailVND": 180000,
          "priceBD": 6.93,
          "costBD": 5.27,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 17,
          "unitProfitBD": 1.66,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_08",
          "name": "Chậu nhựa",
          "retailVND": 192000,
          "priceBD": 7.39,
          "costBD": 5.62,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 16,
          "unitProfitBD": 1.77,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_09",
          "name": "Cây lau nhà",
          "retailVND": 200000,
          "priceBD": 7.7,
          "costBD": 5.85,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 15,
          "unitProfitBD": 1.85,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_10",
          "name": "Thùng rác",
          "retailVND": 208000,
          "priceBD": 8.01,
          "costBD": 6.09,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 14,
          "unitProfitBD": 1.92,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_11",
          "name": "Giá phơi",
          "retailVND": 226000,
          "priceBD": 8.7,
          "costBD": 6.61,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 13,
          "unitProfitBD": 2.09,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_12",
          "name": "Bộ dao",
          "retailVND": 250000,
          "priceBD": 9.62,
          "costBD": 7.31,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 12,
          "unitProfitBD": 2.31,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_13",
          "name": "Bộ muỗng",
          "retailVND": 276000,
          "priceBD": 10.62,
          "costBD": 8.07,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 11,
          "unitProfitBD": 2.55,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_14",
          "name": "Kệ đựng",
          "retailVND": 310000,
          "priceBD": 11.93,
          "costBD": 9.07,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 10,
          "unitProfitBD": 2.86,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "household_factory_15",
          "name": "Hộp đựng thực phẩm",
          "retailVND": 372000,
          "priceBD": 14.32,
          "costBD": 10.88,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 9,
          "unitProfitBD": 3.44,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "paper_factory",
      "name": "Nhà máy giấy",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.68,
      "wageMultiplier": 1.08,
      "buildCostBD": 30000,
      "licenseCostBD": 2400,
      "products": [
        {
          "id": "paper_factory_01",
          "name": "Giấy A4",
          "retailVND": 11000,
          "priceBD": 0.42,
          "costBD": 0.29,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 125,
          "unitProfitBD": 0.13,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_02",
          "name": "Giấy A3",
          "retailVND": 15000,
          "priceBD": 0.58,
          "costBD": 0.39,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 119,
          "unitProfitBD": 0.19,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_03",
          "name": "Giấy vệ sinh",
          "retailVND": 21000,
          "priceBD": 0.81,
          "costBD": 0.55,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 113,
          "unitProfitBD": 0.26,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_04",
          "name": "Giấy ăn",
          "retailVND": 24000,
          "priceBD": 0.92,
          "costBD": 0.63,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 107,
          "unitProfitBD": 0.29,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_05",
          "name": "Khăn giấy",
          "retailVND": 28000,
          "priceBD": 1.08,
          "costBD": 0.73,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 101,
          "unitProfitBD": 0.35,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_06",
          "name": "Giấy cuộn",
          "retailVND": 32000,
          "priceBD": 1.23,
          "costBD": 0.84,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 95,
          "unitProfitBD": 0.39,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_07",
          "name": "Thùng giấy",
          "retailVND": 34000,
          "priceBD": 1.31,
          "costBD": 0.89,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 89,
          "unitProfitBD": 0.42,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_08",
          "name": "Giấy carton",
          "retailVND": 36000,
          "priceBD": 1.39,
          "costBD": 0.95,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 84,
          "unitProfitBD": 0.44,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_09",
          "name": "Giấy báo",
          "retailVND": 38000,
          "priceBD": 1.46,
          "costBD": 0.99,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 78,
          "unitProfitBD": 0.47,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_10",
          "name": "Sổ tay",
          "retailVND": 40000,
          "priceBD": 1.54,
          "costBD": 1.05,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 72,
          "unitProfitBD": 0.49,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_11",
          "name": "Bìa cứng",
          "retailVND": 43000,
          "priceBD": 1.66,
          "costBD": 1.13,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 66,
          "unitProfitBD": 0.53,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_12",
          "name": "Túi giấy",
          "retailVND": 48000,
          "priceBD": 1.85,
          "costBD": 1.26,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 60,
          "unitProfitBD": 0.59,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_13",
          "name": "Bột giấy",
          "retailVND": 52000,
          "priceBD": 2.0,
          "costBD": 1.36,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 54,
          "unitProfitBD": 0.64,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_14",
          "name": "Giấy màu",
          "retailVND": 59000,
          "priceBD": 2.27,
          "costBD": 1.54,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 48,
          "unitProfitBD": 0.73,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "paper_factory_15",
          "name": "Giấy nhãn",
          "retailVND": 71000,
          "priceBD": 2.73,
          "costBD": 1.86,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 42,
          "unitProfitBD": 0.87,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "glass_factory",
      "name": "Nhà máy kính",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.75,
      "wageMultiplier": 1.22,
      "buildCostBD": 33000,
      "licenseCostBD": 2640,
      "products": [
        {
          "id": "glass_factory_01",
          "name": "Kính cửa sổ",
          "retailVND": 48000,
          "priceBD": 1.85,
          "costBD": 1.39,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 35,
          "unitProfitBD": 0.46,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_02",
          "name": "Kính cường lực",
          "retailVND": 68000,
          "priceBD": 2.62,
          "costBD": 1.97,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 33,
          "unitProfitBD": 0.65,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_03",
          "name": "Kính mờ",
          "retailVND": 94000,
          "priceBD": 3.62,
          "costBD": 2.71,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 32,
          "unitProfitBD": 0.91,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_04",
          "name": "Gương soi",
          "retailVND": 105000,
          "priceBD": 4.04,
          "costBD": 3.03,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 30,
          "unitProfitBD": 1.01,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_05",
          "name": "Chai thủy tinh",
          "retailVND": 128000,
          "priceBD": 4.93,
          "costBD": 3.7,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 28,
          "unitProfitBD": 1.23,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_06",
          "name": "Ly thủy tinh",
          "retailVND": 143000,
          "priceBD": 5.5,
          "costBD": 4.12,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 26,
          "unitProfitBD": 1.38,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_07",
          "name": "Bình thủy tinh",
          "retailVND": 153000,
          "priceBD": 5.89,
          "costBD": 4.42,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 25,
          "unitProfitBD": 1.47,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_08",
          "name": "Kính nhà tắm",
          "retailVND": 163000,
          "priceBD": 6.27,
          "costBD": 4.7,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 23,
          "unitProfitBD": 1.57,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_09",
          "name": "Kính xe",
          "retailVND": 170000,
          "priceBD": 6.54,
          "costBD": 4.91,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 21,
          "unitProfitBD": 1.63,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_10",
          "name": "Kính màu",
          "retailVND": 177000,
          "priceBD": 6.81,
          "costBD": 5.11,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 20,
          "unitProfitBD": 1.7,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_11",
          "name": "Kính dán",
          "retailVND": 192000,
          "priceBD": 7.39,
          "costBD": 5.54,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 18,
          "unitProfitBD": 1.85,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_12",
          "name": "Kính nhiều lớp",
          "retailVND": 212000,
          "priceBD": 8.16,
          "costBD": 6.12,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 16,
          "unitProfitBD": 2.04,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_13",
          "name": "Gương trang trí",
          "retailVND": 235000,
          "priceBD": 9.05,
          "costBD": 6.79,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 14,
          "unitProfitBD": 2.26,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_14",
          "name": "Kính mặt bàn",
          "retailVND": 264000,
          "priceBD": 10.16,
          "costBD": 7.62,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 13,
          "unitProfitBD": 2.54,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "glass_factory_15",
          "name": "Kính chống nóng",
          "retailVND": 316000,
          "priceBD": 12.16,
          "costBD": 9.12,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 11,
          "unitProfitBD": 3.04,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "electronics_factory",
      "name": "Nhà máy lắp ráp điện tử",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.81,
      "wageMultiplier": 1.33,
      "buildCostBD": 49000,
      "licenseCostBD": 3920,
      "products": [
        {
          "id": "electronics_factory_01",
          "name": "Adapter",
          "retailVND": 98000,
          "priceBD": 3.77,
          "costBD": 3.05,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 16,
          "unitProfitBD": 0.72,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_02",
          "name": "Sạc điện thoại",
          "retailVND": 140000,
          "priceBD": 5.39,
          "costBD": 4.37,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 15,
          "unitProfitBD": 1.02,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_03",
          "name": "Cáp USB",
          "retailVND": 193000,
          "priceBD": 7.43,
          "costBD": 6.02,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 14,
          "unitProfitBD": 1.41,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_04",
          "name": "Tai nghe",
          "retailVND": 217000,
          "priceBD": 8.35,
          "costBD": 6.76,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 14,
          "unitProfitBD": 1.59,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_05",
          "name": "Bộ điều khiển",
          "retailVND": 262000,
          "priceBD": 10.08,
          "costBD": 8.16,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 13,
          "unitProfitBD": 1.92,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_06",
          "name": "Bộ phát wifi",
          "retailVND": 294000,
          "priceBD": 11.32,
          "costBD": 9.17,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 12,
          "unitProfitBD": 2.15,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_07",
          "name": "Bo mạch",
          "retailVND": 315000,
          "priceBD": 12.12,
          "costBD": 9.82,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 11,
          "unitProfitBD": 2.3,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_08",
          "name": "Đèn LED",
          "retailVND": 336000,
          "priceBD": 12.93,
          "costBD": 10.47,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 10,
          "unitProfitBD": 2.46,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_09",
          "name": "Ổ cắm",
          "retailVND": 350000,
          "priceBD": 13.47,
          "costBD": 10.91,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 10,
          "unitProfitBD": 2.56,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_10",
          "name": "Camera mini",
          "retailVND": 364000,
          "priceBD": 14.01,
          "costBD": 11.35,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 9,
          "unitProfitBD": 2.66,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_11",
          "name": "Loa Bluetooth",
          "retailVND": 395000,
          "priceBD": 15.2,
          "costBD": 12.31,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 8,
          "unitProfitBD": 2.89,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_12",
          "name": "Chuột máy tính",
          "retailVND": 438000,
          "priceBD": 16.86,
          "costBD": 13.66,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 7,
          "unitProfitBD": 3.2,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_13",
          "name": "Bàn phím",
          "retailVND": 483000,
          "priceBD": 18.59,
          "costBD": 15.06,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 7,
          "unitProfitBD": 3.53,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_14",
          "name": "Màn hình nhỏ",
          "retailVND": 542000,
          "priceBD": 20.86,
          "costBD": 16.9,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 6,
          "unitProfitBD": 3.96,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "electronics_factory_15",
          "name": "Bộ nguồn",
          "retailVND": 651000,
          "priceBD": 25.06,
          "costBD": 20.3,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 5,
          "unitProfitBD": 4.76,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "garment_factory",
      "name": "Nhà máy may mặc",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.72,
      "wageMultiplier": 1.14,
      "buildCostBD": 22000,
      "licenseCostBD": 1760,
      "products": [
        {
          "id": "garment_factory_01",
          "name": "Áo thun",
          "retailVND": 18000,
          "priceBD": 5.0,
          "costBD": 3.2,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 2,
          "unitProfitBD": 1.8,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_02",
          "name": "Áo sơ mi",
          "retailVND": 26000,
          "priceBD": 5.36,
          "costBD": 3.43,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 2,
          "unitProfitBD": 1.93,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_03",
          "name": "Áo polo",
          "retailVND": 36000,
          "priceBD": 5.72,
          "costBD": 3.66,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 4,
          "unitProfitBD": 2.06,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_04",
          "name": "Áo khoác",
          "retailVND": 40000,
          "priceBD": 6.08,
          "costBD": 3.89,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 4,
          "unitProfitBD": 2.19,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_05",
          "name": "Quần jean",
          "retailVND": 49000,
          "priceBD": 6.44,
          "costBD": 4.12,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 3,
          "unitProfitBD": 2.32,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_06",
          "name": "Quần kaki",
          "retailVND": 55000,
          "priceBD": 6.8,
          "costBD": 4.35,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 3,
          "unitProfitBD": 2.45,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_07",
          "name": "Váy",
          "retailVND": 58000,
          "priceBD": 7.16,
          "costBD": 4.58,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 3,
          "unitProfitBD": 2.58,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_08",
          "name": "Đầm",
          "retailVND": 62000,
          "priceBD": 7.52,
          "costBD": 4.81,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 3,
          "unitProfitBD": 2.71,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_09",
          "name": "Đồng phục",
          "retailVND": 65000,
          "priceBD": 7.88,
          "costBD": 5.04,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 3,
          "unitProfitBD": 2.84,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_10",
          "name": "Áo bảo hộ",
          "retailVND": 68000,
          "priceBD": 8.24,
          "costBD": 5.27,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 3,
          "unitProfitBD": 2.97,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_11",
          "name": "Quần short",
          "retailVND": 73000,
          "priceBD": 8.6,
          "costBD": 5.5,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 3,
          "unitProfitBD": 3.1,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_12",
          "name": "Đồ ngủ",
          "retailVND": 81000,
          "priceBD": 8.96,
          "costBD": 5.73,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 2,
          "unitProfitBD": 3.23,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_13",
          "name": "Bộ thể thao",
          "retailVND": 90000,
          "priceBD": 9.32,
          "costBD": 5.96,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 2,
          "unitProfitBD": 3.36,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_14",
          "name": "Áo len",
          "retailVND": 101000,
          "priceBD": 9.68,
          "costBD": 6.2,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 2,
          "unitProfitBD": 3.48,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "garment_factory_15",
          "name": "Áo hoodie",
          "retailVND": 121000,
          "priceBD": 10.04,
          "costBD": 6.43,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 2,
          "unitProfitBD": 3.61,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "plastic_factory",
      "name": "Nhà máy nhựa",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.71,
      "wageMultiplier": 1.14,
      "buildCostBD": 28000,
      "licenseCostBD": 2240,
      "products": [
        {
          "id": "plastic_factory_01",
          "name": "Ống PVC",
          "retailVND": 15000,
          "priceBD": 0.58,
          "costBD": 0.41,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 85,
          "unitProfitBD": 0.17,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_02",
          "name": "Co nối PVC",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.6,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 81,
          "unitProfitBD": 0.25,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_03",
          "name": "Chai PET",
          "retailVND": 30000,
          "priceBD": 1.15,
          "costBD": 0.82,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 77,
          "unitProfitBD": 0.33,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_04",
          "name": "Can nhựa",
          "retailVND": 34000,
          "priceBD": 1.31,
          "costBD": 0.93,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 73,
          "unitProfitBD": 0.38,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_05",
          "name": "Hộp nhựa",
          "retailVND": 41000,
          "priceBD": 1.58,
          "costBD": 1.12,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 70,
          "unitProfitBD": 0.46,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_06",
          "name": "Rổ nhựa",
          "retailVND": 46000,
          "priceBD": 1.77,
          "costBD": 1.26,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 66,
          "unitProfitBD": 0.51,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_07",
          "name": "Ghế nhựa",
          "retailVND": 50000,
          "priceBD": 1.92,
          "costBD": 1.36,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 62,
          "unitProfitBD": 0.56,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_08",
          "name": "Chậu nhựa",
          "retailVND": 53000,
          "priceBD": 2.04,
          "costBD": 1.45,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 58,
          "unitProfitBD": 0.59,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_09",
          "name": "Tấm nhựa",
          "retailVND": 55000,
          "priceBD": 2.12,
          "costBD": 1.51,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 54,
          "unitProfitBD": 0.61,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_10",
          "name": "Túi nhựa",
          "retailVND": 57000,
          "priceBD": 2.19,
          "costBD": 1.55,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 50,
          "unitProfitBD": 0.64,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_11",
          "name": "Thùng nhựa",
          "retailVND": 62000,
          "priceBD": 2.39,
          "costBD": 1.7,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 46,
          "unitProfitBD": 0.69,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_12",
          "name": "Khay nhựa",
          "retailVND": 69000,
          "priceBD": 2.66,
          "costBD": 1.89,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 43,
          "unitProfitBD": 0.77,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_13",
          "name": "Màng nhựa",
          "retailVND": 76000,
          "priceBD": 2.93,
          "costBD": 2.08,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 39,
          "unitProfitBD": 0.85,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_14",
          "name": "Nắp chai",
          "retailVND": 85000,
          "priceBD": 3.27,
          "costBD": 2.32,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 35,
          "unitProfitBD": 0.95,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "plastic_factory_15",
          "name": "Chi tiết ép nhựa",
          "retailVND": 102000,
          "priceBD": 3.93,
          "costBD": 2.79,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 31,
          "unitProfitBD": 1.14,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "bottle_factory",
      "name": "Nhà máy nước đóng chai",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.7,
      "wageMultiplier": 1.01,
      "buildCostBD": 24000,
      "licenseCostBD": 1920,
      "products": [
        {
          "id": "bottle_factory_01",
          "name": "Nước lọc 350ml",
          "retailVND": 4000,
          "priceBD": 0.15,
          "costBD": 0.1,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 250,
          "unitProfitBD": 0.05,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_02",
          "name": "Nước lọc 500ml",
          "retailVND": 6000,
          "priceBD": 0.23,
          "costBD": 0.16,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 240,
          "unitProfitBD": 0.07,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_03",
          "name": "Nước lọc 1L",
          "retailVND": 8000,
          "priceBD": 0.31,
          "costBD": 0.22,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 230,
          "unitProfitBD": 0.09,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_04",
          "name": "Nước lọc 1.5L",
          "retailVND": 9000,
          "priceBD": 0.35,
          "costBD": 0.24,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 220,
          "unitProfitBD": 0.11,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_05",
          "name": "Nước lọc 5L",
          "retailVND": 10000,
          "priceBD": 0.38,
          "costBD": 0.27,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 210,
          "unitProfitBD": 0.11,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_06",
          "name": "Nước tinh khiết",
          "retailVND": 12000,
          "priceBD": 0.46,
          "costBD": 0.32,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 200,
          "unitProfitBD": 0.14,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_07",
          "name": "Nước khoáng",
          "retailVND": 13000,
          "priceBD": 0.5,
          "costBD": 0.35,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 190,
          "unitProfitBD": 0.15,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_08",
          "name": "Nước có ga",
          "retailVND": 13000,
          "priceBD": 0.5,
          "costBD": 0.35,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 180,
          "unitProfitBD": 0.15,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_09",
          "name": "Trà đóng chai",
          "retailVND": 14000,
          "priceBD": 0.54,
          "costBD": 0.38,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 170,
          "unitProfitBD": 0.16,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_10",
          "name": "Trà xanh",
          "retailVND": 15000,
          "priceBD": 0.58,
          "costBD": 0.41,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 160,
          "unitProfitBD": 0.17,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_11",
          "name": "Nước vị chanh",
          "retailVND": 16000,
          "priceBD": 0.62,
          "costBD": 0.43,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 150,
          "unitProfitBD": 0.19,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_12",
          "name": "Nước vị đào",
          "retailVND": 18000,
          "priceBD": 0.69,
          "costBD": 0.48,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 140,
          "unitProfitBD": 0.21,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_13",
          "name": "Nước bổ sung điện giải",
          "retailVND": 19000,
          "priceBD": 0.73,
          "costBD": 0.51,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 130,
          "unitProfitBD": 0.22,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_14",
          "name": "Nước thảo mộc",
          "retailVND": 22000,
          "priceBD": 0.85,
          "costBD": 0.59,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 120,
          "unitProfitBD": 0.26,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "bottle_factory_15",
          "name": "Nước bình 19L",
          "retailVND": 26000,
          "priceBD": 1.0,
          "costBD": 0.7,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 110,
          "unitProfitBD": 0.3,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "dairy_factory",
      "name": "Nhà máy sữa",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.73,
      "wageMultiplier": 1.18,
      "buildCostBD": 39000,
      "licenseCostBD": 3120,
      "products": [
        {
          "id": "dairy_factory_01",
          "name": "Sữa tươi 1L",
          "retailVND": 11000,
          "priceBD": 0.42,
          "costBD": 0.31,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 150,
          "unitProfitBD": 0.11,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_02",
          "name": "Sữa tươi 180ml",
          "retailVND": 16000,
          "priceBD": 0.62,
          "costBD": 0.45,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 143,
          "unitProfitBD": 0.17,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_03",
          "name": "Sữa chua",
          "retailVND": 23000,
          "priceBD": 0.89,
          "costBD": 0.65,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 136,
          "unitProfitBD": 0.24,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_04",
          "name": "Sữa chua uống",
          "retailVND": 25000,
          "priceBD": 0.96,
          "costBD": 0.7,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 130,
          "unitProfitBD": 0.26,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_05",
          "name": "Sữa đặc",
          "retailVND": 31000,
          "priceBD": 1.19,
          "costBD": 0.87,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 123,
          "unitProfitBD": 0.32,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_06",
          "name": "Sữa bột",
          "retailVND": 34000,
          "priceBD": 1.31,
          "costBD": 0.96,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 116,
          "unitProfitBD": 0.35,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_07",
          "name": "Phô mai",
          "retailVND": 37000,
          "priceBD": 1.42,
          "costBD": 1.04,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 109,
          "unitProfitBD": 0.38,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_08",
          "name": "Bơ",
          "retailVND": 39000,
          "priceBD": 1.5,
          "costBD": 1.09,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 102,
          "unitProfitBD": 0.41,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_09",
          "name": "Sữa đậu nành",
          "retailVND": 41000,
          "priceBD": 1.58,
          "costBD": 1.15,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 96,
          "unitProfitBD": 0.43,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_10",
          "name": "Sữa hạt",
          "retailVND": 43000,
          "priceBD": 1.66,
          "costBD": 1.21,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 89,
          "unitProfitBD": 0.45,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_11",
          "name": "Sữa chua nếp cẩm",
          "retailVND": 46000,
          "priceBD": 1.77,
          "costBD": 1.29,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 82,
          "unitProfitBD": 0.48,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_12",
          "name": "Sữa tươi dâu",
          "retailVND": 51000,
          "priceBD": 1.96,
          "costBD": 1.43,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 75,
          "unitProfitBD": 0.53,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_13",
          "name": "Sữa tươi socola",
          "retailVND": 57000,
          "priceBD": 2.19,
          "costBD": 1.6,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 69,
          "unitProfitBD": 0.59,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_14",
          "name": "Kem sữa",
          "retailVND": 64000,
          "priceBD": 2.46,
          "costBD": 1.8,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 62,
          "unitProfitBD": 0.66,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "dairy_factory_15",
          "name": "Sữa chua Hy Lạp",
          "retailVND": 76000,
          "priceBD": 2.93,
          "costBD": 2.14,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 55,
          "unitProfitBD": 0.79,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "construction_factory",
      "name": "Nhà máy vật liệu xây dựng",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.73,
      "wageMultiplier": 1.24,
      "buildCostBD": 39000,
      "licenseCostBD": 3120,
      "products": [
        {
          "id": "construction_factory_01",
          "name": "Gạch đất nung",
          "retailVND": 31000,
          "priceBD": 1.19,
          "costBD": 0.87,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 48,
          "unitProfitBD": 0.32,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_02",
          "name": "Gạch không nung",
          "retailVND": 44000,
          "priceBD": 1.69,
          "costBD": 1.23,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 46,
          "unitProfitBD": 0.46,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_03",
          "name": "Gạch lát",
          "retailVND": 61000,
          "priceBD": 2.35,
          "costBD": 1.72,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 43,
          "unitProfitBD": 0.63,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_04",
          "name": "Gạch men",
          "retailVND": 68000,
          "priceBD": 2.62,
          "costBD": 1.91,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 41,
          "unitProfitBD": 0.71,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_05",
          "name": "Xi măng bao",
          "retailVND": 82000,
          "priceBD": 3.16,
          "costBD": 2.31,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 38,
          "unitProfitBD": 0.85,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_06",
          "name": "Cát xây",
          "retailVND": 92000,
          "priceBD": 3.54,
          "costBD": 2.58,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 36,
          "unitProfitBD": 0.96,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_07",
          "name": "Đá xây",
          "retailVND": 99000,
          "priceBD": 3.81,
          "costBD": 2.78,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 33,
          "unitProfitBD": 1.03,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_08",
          "name": "Ngói",
          "retailVND": 106000,
          "priceBD": 4.08,
          "costBD": 2.98,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 31,
          "unitProfitBD": 1.1,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_09",
          "name": "Sắt thép thanh",
          "retailVND": 110000,
          "priceBD": 4.23,
          "costBD": 3.09,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 29,
          "unitProfitBD": 1.14,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_10",
          "name": "Sơn tường",
          "retailVND": 114000,
          "priceBD": 4.39,
          "costBD": 3.2,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 26,
          "unitProfitBD": 1.19,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_11",
          "name": "Vữa khô",
          "retailVND": 124000,
          "priceBD": 4.77,
          "costBD": 3.48,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 24,
          "unitProfitBD": 1.29,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_12",
          "name": "Keo dán gạch",
          "retailVND": 138000,
          "priceBD": 5.31,
          "costBD": 3.88,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 21,
          "unitProfitBD": 1.43,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_13",
          "name": "Tấm xi măng",
          "retailVND": 152000,
          "priceBD": 5.85,
          "costBD": 4.27,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 19,
          "unitProfitBD": 1.58,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_14",
          "name": "Tấm trần",
          "retailVND": 170000,
          "priceBD": 6.54,
          "costBD": 4.77,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 16,
          "unitProfitBD": 1.77,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "construction_factory_15",
          "name": "Gạch block",
          "retailVND": 205000,
          "priceBD": 7.89,
          "costBD": 5.76,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 14,
          "unitProfitBD": 2.13,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "pack_factory",
      "name": "Nhà máy đóng gói",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.73,
      "wageMultiplier": 1.1,
      "buildCostBD": 18000,
      "licenseCostBD": 1440,
      "products": [
        {
          "id": "pack_factory_01",
          "name": "Hộp giấy",
          "retailVND": 10000,
          "priceBD": 0.38,
          "costBD": 0.28,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 130,
          "unitProfitBD": 0.1,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_02",
          "name": "Thùng carton",
          "retailVND": 14000,
          "priceBD": 0.54,
          "costBD": 0.39,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 124,
          "unitProfitBD": 0.15,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_03",
          "name": "Bao giấy",
          "retailVND": 19000,
          "priceBD": 0.73,
          "costBD": 0.53,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 118,
          "unitProfitBD": 0.2,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_04",
          "name": "Túi giấy",
          "retailVND": 21000,
          "priceBD": 0.81,
          "costBD": 0.59,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 112,
          "unitProfitBD": 0.22,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_05",
          "name": "Túi nilon",
          "retailVND": 26000,
          "priceBD": 1.0,
          "costBD": 0.73,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 106,
          "unitProfitBD": 0.27,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_06",
          "name": "Hộp nhựa",
          "retailVND": 29000,
          "priceBD": 1.12,
          "costBD": 0.82,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 100,
          "unitProfitBD": 0.3,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_07",
          "name": "Hộp đựng thực phẩm",
          "retailVND": 31000,
          "priceBD": 1.19,
          "costBD": 0.87,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 94,
          "unitProfitBD": 0.32,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_08",
          "name": "Màng co",
          "retailVND": 33000,
          "priceBD": 1.27,
          "costBD": 0.93,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 88,
          "unitProfitBD": 0.34,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_09",
          "name": "Băng keo",
          "retailVND": 34000,
          "priceBD": 1.31,
          "costBD": 0.96,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 83,
          "unitProfitBD": 0.35,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_10",
          "name": "Túi zip",
          "retailVND": 35000,
          "priceBD": 1.35,
          "costBD": 0.99,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 77,
          "unitProfitBD": 0.36,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_11",
          "name": "Hộp mỹ phẩm",
          "retailVND": 38000,
          "priceBD": 1.46,
          "costBD": 1.07,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 71,
          "unitProfitBD": 0.39,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_12",
          "name": "Thùng vận chuyển",
          "retailVND": 42000,
          "priceBD": 1.62,
          "costBD": 1.18,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 65,
          "unitProfitBD": 0.44,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_13",
          "name": "Khay carton",
          "retailVND": 47000,
          "priceBD": 1.81,
          "costBD": 1.32,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 59,
          "unitProfitBD": 0.49,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_14",
          "name": "Bao bì in",
          "retailVND": 53000,
          "priceBD": 2.04,
          "costBD": 1.49,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 53,
          "unitProfitBD": 0.55,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "pack_factory_15",
          "name": "Giấy gói",
          "retailVND": 63000,
          "priceBD": 2.42,
          "costBD": 1.77,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 47,
          "unitProfitBD": 0.65,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "wood_factory",
      "name": "Nhà máy đồ gỗ",
      "kind": "industry",
      "dailyOrdersPerResident": 0,
      "demandPctPerPhase": 0,
      "estimatedCostRatio": 0.68,
      "wageMultiplier": 1.22,
      "buildCostBD": 25000,
      "licenseCostBD": 2000,
      "products": [
        {
          "id": "wood_factory_01",
          "name": "Bàn gỗ",
          "retailVND": 36000,
          "priceBD": 1.39,
          "costBD": 0.95,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 21,
          "unitProfitBD": 0.44,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_02",
          "name": "Ghế gỗ",
          "retailVND": 52000,
          "priceBD": 2.0,
          "costBD": 1.36,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 20,
          "unitProfitBD": 0.64,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_03",
          "name": "Tủ áo",
          "retailVND": 72000,
          "priceBD": 2.77,
          "costBD": 1.88,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 19,
          "unitProfitBD": 0.89,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_04",
          "name": "Giường",
          "retailVND": 81000,
          "priceBD": 3.12,
          "costBD": 2.12,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 18,
          "unitProfitBD": 1.0,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_05",
          "name": "Kệ sách",
          "retailVND": 98000,
          "priceBD": 3.77,
          "costBD": 2.56,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 17,
          "unitProfitBD": 1.21,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_06",
          "name": "Kệ bếp",
          "retailVND": 109000,
          "priceBD": 4.2,
          "costBD": 2.86,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 16,
          "unitProfitBD": 1.34,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_07",
          "name": "Kệ tivi",
          "retailVND": 117000,
          "priceBD": 4.5,
          "costBD": 3.06,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 15,
          "unitProfitBD": 1.44,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_08",
          "name": "Bàn ăn",
          "retailVND": 125000,
          "priceBD": 4.81,
          "costBD": 3.27,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 14,
          "unitProfitBD": 1.54,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_09",
          "name": "Ghế ăn",
          "retailVND": 130000,
          "priceBD": 5.0,
          "costBD": 3.4,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 12,
          "unitProfitBD": 1.6,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_10",
          "name": "Tủ giày",
          "retailVND": 135000,
          "priceBD": 5.2,
          "costBD": 3.54,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 11,
          "unitProfitBD": 1.66,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_11",
          "name": "Tủ hồ sơ",
          "retailVND": 147000,
          "priceBD": 5.66,
          "costBD": 3.85,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 10,
          "unitProfitBD": 1.81,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_12",
          "name": "Bàn làm việc",
          "retailVND": 162000,
          "priceBD": 6.24,
          "costBD": 4.24,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 9,
          "unitProfitBD": 2.0,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_13",
          "name": "Bàn trà",
          "retailVND": 179000,
          "priceBD": 6.89,
          "costBD": 4.69,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 8,
          "unitProfitBD": 2.2,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_14",
          "name": "Tủ sách",
          "retailVND": 202000,
          "priceBD": 7.78,
          "costBD": 5.29,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 7,
          "unitProfitBD": 2.49,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        },
        {
          "id": "wood_factory_15",
          "name": "Tủ đựng đồ",
          "retailVND": 242000,
          "priceBD": 9.31,
          "costBD": 6.33,
          "sourceConfidence": "estimate",
          "unitsPerWorkerPerDay": 6,
          "unitProfitBD": 2.98,
          "marginNormalized": true,
          "unitProfitStatus": "bounded_by_retail_reference_estimate",
          "balanceStatus": "giả định cân bằng; năng suất theo loại sản phẩm"
        }
      ],
      "catalogStatus": "proposed",
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "livestock",
      "name": "Chăn nuôi",
      "kind": "agriculture",
      "dailyOrdersPerResident": 0,
      "estimatedCostRatio": 0,
      "wageMultiplier": 0,
      "buildCostBD": 0,
      "licenseCostBD": 150,
      "products": [
        {
          "id": "livestock_01",
          "name": "Gà",
          "inputBD": 14,
          "days": 7,
          "maxPerPlot": 30,
          "profitRatio": 0.16
        },
        {
          "id": "livestock_02",
          "name": "Vịt",
          "inputBD": 15,
          "days": 8,
          "maxPerPlot": 25,
          "profitRatio": 0.15
        },
        {
          "id": "livestock_03",
          "name": "Ngan",
          "inputBD": 23,
          "days": 13,
          "maxPerPlot": 20,
          "profitRatio": 0.18
        },
        {
          "id": "livestock_04",
          "name": "Chim cút",
          "inputBD": 4,
          "days": 5,
          "maxPerPlot": 60,
          "profitRatio": 0.13
        },
        {
          "id": "livestock_05",
          "name": "Bồ câu",
          "inputBD": 13,
          "days": 12,
          "maxPerPlot": 25,
          "profitRatio": 0.2
        },
        {
          "id": "livestock_06",
          "name": "Thỏ",
          "inputBD": 18,
          "days": 18,
          "maxPerPlot": 15,
          "profitRatio": 0.21
        },
        {
          "id": "livestock_07",
          "name": "Heo",
          "inputBD": 140,
          "days": 30,
          "maxPerPlot": 6,
          "profitRatio": 0.19
        },
        {
          "id": "livestock_08",
          "name": "Dê",
          "inputBD": 170,
          "days": 45,
          "maxPerPlot": 5,
          "profitRatio": 0.22
        },
        {
          "id": "livestock_09",
          "name": "Cừu",
          "inputBD": 210,
          "days": 55,
          "maxPerPlot": 4,
          "profitRatio": 0.23
        },
        {
          "id": "livestock_10",
          "name": "Bò thịt",
          "inputBD": 550,
          "days": 90,
          "maxPerPlot": 2,
          "profitRatio": 0.24
        },
        {
          "id": "livestock_11",
          "name": "Bò sữa",
          "inputBD": 650,
          "days": 80,
          "maxPerPlot": 2,
          "profitRatio": 0.17
        },
        {
          "id": "livestock_12",
          "name": "Trâu",
          "inputBD": 680,
          "days": 100,
          "maxPerPlot": 2,
          "profitRatio": 0.22
        },
        {
          "id": "livestock_13",
          "name": "Cá rô phi nuôi",
          "inputBD": 6,
          "days": 28,
          "maxPerPlot": 60,
          "profitRatio": 0.18
        },
        {
          "id": "livestock_14",
          "name": "Cá trê nuôi",
          "inputBD": 9,
          "days": 25,
          "maxPerPlot": 50,
          "profitRatio": 0.2
        },
        {
          "id": "livestock_15",
          "name": "Tôm nuôi",
          "inputBD": 10,
          "days": 35,
          "maxPerPlot": 60,
          "profitRatio": 0.3
        }
      ],
      "catalogStatus": "proposed",
      "demandPctPerPhase": 0,
      "demandRateStatus": "not_market_tick_based"
    },
    {
      "id": "crops",
      "name": "Trồng trọt",
      "kind": "agriculture",
      "dailyOrdersPerResident": 0,
      "estimatedCostRatio": 0,
      "wageMultiplier": 0,
      "buildCostBD": 0,
      "licenseCostBD": 150,
      "products": [
        {
          "id": "crops_01",
          "name": "Bắp",
          "inputBD": 12,
          "days": 3,
          "maxPerPlot": 50,
          "profitRatio": 0.14
        },
        {
          "id": "crops_02",
          "name": "Lúa",
          "inputBD": 15,
          "days": 5,
          "maxPerPlot": 40,
          "profitRatio": 0.12
        },
        {
          "id": "crops_03",
          "name": "Khoai lang",
          "inputBD": 10,
          "days": 5,
          "maxPerPlot": 45,
          "profitRatio": 0.16
        },
        {
          "id": "crops_04",
          "name": "Khoai mì",
          "inputBD": 9,
          "days": 8,
          "maxPerPlot": 30,
          "profitRatio": 0.18
        },
        {
          "id": "crops_05",
          "name": "Cà chua",
          "inputBD": 11,
          "days": 7,
          "maxPerPlot": 35,
          "profitRatio": 0.17
        },
        {
          "id": "crops_06",
          "name": "Dưa leo",
          "inputBD": 8,
          "days": 5,
          "maxPerPlot": 45,
          "profitRatio": 0.13
        },
        {
          "id": "crops_07",
          "name": "Bắp cải",
          "inputBD": 13,
          "days": 9,
          "maxPerPlot": 30,
          "profitRatio": 0.2
        },
        {
          "id": "crops_08",
          "name": "Ớt",
          "inputBD": 9,
          "days": 12,
          "maxPerPlot": 35,
          "profitRatio": 0.24
        },
        {
          "id": "crops_09",
          "name": "Đậu bắp",
          "inputBD": 8,
          "days": 6,
          "maxPerPlot": 45,
          "profitRatio": 0.16
        },
        {
          "id": "crops_10",
          "name": "Rau muống",
          "inputBD": 3,
          "days": 2,
          "maxPerPlot": 60,
          "profitRatio": 0.11
        },
        {
          "id": "crops_11",
          "name": "Cải xanh",
          "inputBD": 5,
          "days": 3,
          "maxPerPlot": 55,
          "profitRatio": 0.11
        },
        {
          "id": "crops_12",
          "name": "Bí đỏ",
          "inputBD": 16,
          "days": 12,
          "maxPerPlot": 20,
          "profitRatio": 0.25
        },
        {
          "id": "crops_13",
          "name": "Dưa hấu",
          "inputBD": 18,
          "days": 15,
          "maxPerPlot": 20,
          "profitRatio": 0.27
        },
        {
          "id": "crops_14",
          "name": "Chuối",
          "inputBD": 22,
          "days": 30,
          "maxPerPlot": 12,
          "profitRatio": 0.24
        },
        {
          "id": "crops_15",
          "name": "Đu đủ",
          "inputBD": 25,
          "days": 35,
          "maxPerPlot": 10,
          "profitRatio": 0.28
        }
      ],
      "catalogStatus": "proposed",
      "demandPctPerPhase": 0,
      "demandRateStatus": "not_market_tick_based"
    }
  ],
  "landMarketSources": [
    {
      "label": "Nhà Tốt, giá rao đất Tiền Giang tháng 11/2026 (TB ~2,5 triệu VND/m²)",
      "url": "https://www.nhatot.com/mua-ban-dat-tien-giang/"
    },
    {
      "label": "Bộ Xây dựng, báo cáo đất nền quý II/2026 (TB ~40 triệu VND/m²)",
      "url": "https://batdongsan.baoxaydung.vn/gia-bat-dong-san-nhieu-phan-khuc-giam-trong-quy-ii-2026-19226082112321426.htm"
    }
  ],
  "marketPriceSources": [
    {
      "label": "PEN bảng giá đi chợ 23/11/2026",
      "url": "https://pen.vn/di-cho"
    },
    {
      "label": "PEN Hà Nội giá gạo/dầu/sữa/mì",
      "url": "https://pen.vn/di-cho?khu-vuc=hn"
    },
    {
      "label": "Điện Máy Xanh khuyến mãi tháng 11/2026",
      "url": "https://www.dienmayxanh.com/khuyen-mai/tuan-le-bep-tien-loi-sale-soc-toi-50-1603533"
    },
    {
      "label": "Điện Máy Xanh máy lạnh",
      "url": "https://www.dienmayxanh.com/may-lanh"
    },
    {
      "label": "Express Center bảng giá bảo dưỡng 2026",
      "url": "https://expresscenter.vn/blogs/news/lich-bao-duong-xe-may-dinh-ky-tai-express-center"
    },
    {
      "label": "Hasaki nhóm dịch vụ tóc/da đầu",
      "url": "https://hasaki.vn/danh-muc/dermahair-c2298.html"
    },
    {
      "label": "Vietcombank USD/VND 23/11/2026 (nguồn tổng hợp)",
      "url": "https://giavang.app/ty-gia/usd-vnd"
    },
    {
      "label": "PEN TP.HCM, khảo sát giá tiêu dùng 22/11/2026",
      "url": "https://pen.vn/di-cho"
    },
    {
      "label": "Báo Người Lao Động, giá rau chợ lẻ 8/4/2026",
      "url": "https://tuoitre.vn/nld/cung-mot-loai-rau-gia-cho-le-cao-gap-2-3-lan-cho-dau-moi-196260408102926032.htm"
    },
    {
      "label": "Sở KH&CN Cần Thơ: khảo sát tần suất mua lương thực, thực phẩm",
      "url": "https://sokhcn.cantho.gov.vn/default.aspx?nid=30498&pid=57"
    }
  ],
  "populationGrowthMode": "adaptive_bounded",
  "populationMinimum": 10000,
  "populationComfortCap": 1000000,
  "populationGrowthHighRealDayPercent": 10,
  "populationGrowthLowRealDayPercent": -5,
  "populationGrowthRandomDeviationPercentPoints": 1,
  "populationGrowthAdaptationPerGameDay": 0.008,
  "populationGrowthDivisor": 6,
  "populationCap": 1000000,
  "industrialContractDays": 3,
  "realEstateDemandPerResidentPerPhase": 2e-07,
  "catalogStatus": "50 ngành mẫu để mô phỏng, GDD v1.4 chưa phê duyệt đủ tên/giá",
  "governmentUpgradeEveryGameDays": 12,
  "governmentUpgradeMaxTileRatio": 0.10,
  "governmentEarmarkRatio": 0.70,
  "governmentSpendFromEarmarkRatio": 0.60,
  "landUpgradeFixedBDByType": {"road":[500,500,500,500],"river":[750,750,750,750],"civil":[500,500,500,500],"agriculture":[300,300,300,300],"free":[500,500,500,500],"admin":[500,500,500,500]},
  "tileLevelWaveRealDays": 0, // v39: no automatic upgrade; legacy key disabled
  "tileUpgradeSchedule": "complete_all_tiles_before_next_level",
  "tileMaxLevel": 5,
  "populationGrowthJitterRatio": 0,
  "populationGrowthDipChancePerGameDay": 0,
  "populationGrowthDipDurationDays": 0,
  "populationGrowthDipAmountPerRealDay": 0,
  "landPriceDensityDivisor": 100, // legacy ignored for land prices
  "salaryDensityDivisor": 10, // legacy, replaced by bounded population-driven wage multiplier
  "salaryShiftHours": 4.8,
  "salaryPopulationBase": 10000,
  "salaryPopulationAtMax": 1000000,
  "salaryMaxPopulationPremiumRatio": 0.25,
  "lossStreakDaysBeforeListing": 6,
  "listingBuildingValueRatio": 0.7,
  "botListingPurchaseChancePerReview": 0.05,
  "consumerBudgetBDPerResidentPerGameDay": 0.06,
  "marketDemandReferencePopulation": 1000000,
  "marketCoverageAssumptionRatio": 0.025,
  "realEstateDailyConfirmedBuysPerResident": 0.00005,
  "npcStartupGroupWeights": {
    "retail": 24,
    "food": 22,
    "service": 18,
    "realestate": 18,
    "industry": 12,
    "agriculture": 6
  },
  "factoryOrderWorkerDaysMin": 3,
  "factoryOrderWorkerDaysMax": 12,
  "factoryBalanceNote": "Nhà máy: công suất = nhân viên × sản phẩm/người/ngày. Năng suất bản demo hiệu chỉnh theo chủng loại; áo sơ mi 2/người/ngày. Tối thiểu 16 đơn/ngày, tăng theo nhà máy rảnh, kho tối đa 80."
};

// Catalogue agricole et recettes des deux filières de transformation.
{
 const c=window.ECON_CONFIG;
 // Population-based spending and visit frequency are independent of new store openings.
 c.consumerBudgetBDPerResidentPerGameDay=1.2;
 for(const s of c.sectors.filter(s=>['retail','food','service'].includes(s.kind))){
  s.dailyOrdersPerResident=+(s.dailyOrdersPerResident*(s.kind==='food'?8:5)).toFixed(8);
  s.demandPctPerPhase=s.dailyOrdersPerResident/c.phasesPerGameDay;
 }
 c.version='70.0.0';
 const crops=c.sectors.find(s=>s.id==='crops'), animals=c.sectors.find(s=>s.id==='livestock');
 for(const [name,inputBD,days,maxPerPlot] of [['Đậu nành',18,10,40],['Mía',24,18,36],['Đậu phộng',20,11,32],['Mè',22,14,30],['Dứa',32,24,28]]){
  crops.products.push({id:'crops_'+(crops.products.length+1),name,inputBD,days,maxPerPlot});
 }
 animals.products.length=10;
 const plants=[crops,animals].map(f=>{
  const products=f.products.map((raw,i)=>{
   raw.profitRatio=+(0.20+Math.min(.36,raw.days*.008)).toFixed(3);
   const costBD=+(raw.inputBD*(1+raw.profitRatio)).toFixed(2);
   const priceBD=+(costBD*1.10+Math.max(3,costBD*.14)).toFixed(2);
   return {id:'processed_'+raw.id,name:raw.name+' chế biến',costBD,priceBD,unitProfitBD:+(priceBD-costBD*1.1).toFixed(2),unitsPerWorkerPerDay:6,rawSector:f.id,rawIndex:i};
  });
  return {id:'processing_'+f.id,kind:'industry',name:f===crops?'Xưởng chế biến cây trồng':'Xưởng chế biến chăn nuôi',products,buildCostBD:0,licenseCostBD:0,wageMultiplier:1,dailyOrdersPerResident:0,estimatedCostRatio:0};
 });
 c.sectors=c.sectors.filter(s=>s.kind!=='industry').concat(plants);
}
