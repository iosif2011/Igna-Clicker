(() => {
  "use strict";

  const SAVE_KEY = "igna-tsoureki-clicker-save-v1";
  const SAVE_BACKUP_KEY = `${SAVE_KEY}-backup`;
  const SAVE_BACKUP_TIME_KEY = `${SAVE_KEY}-backup-time`;
  const XISIA_EXCHANGE_COST = 100000;
  const DB_NAME = "igna-tsoureki-clicker";
  const DB_STORE = "saves";
  let durableSave = null;
  let dbPromise;
  function openSaveDb() {
    if (!window.indexedDB) return Promise.resolve(null);
    if (!dbPromise) dbPromise = new Promise(resolve => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(DB_STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    });
    return dbPromise;
  }
  async function readDurableSave() {
    const db = await openSaveDb();
    if (!db) return null;
    return new Promise(resolve => {
      const request = db.transaction(DB_STORE, "readonly").objectStore(DB_STORE).get(SAVE_KEY);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  }
  async function writeDurableSave(value) {
    const db = await openSaveDb();
    if (!db) throw new Error("Durable storage is unavailable");
    await new Promise((resolve, reject) => {
      const request = db.transaction(DB_STORE, "readwrite").objectStore(DB_STORE).put(value, SAVE_KEY);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
  const icon = "assets/clicker/tsoureki.png";
  const buildings = [
    ["cursor", "Igna's Sword", 15, 0.1, "assets/wiki/ignas-sword.png", "A suspicious sword clicks the dough for you."],
    ["oven", "Tsoureki Oven", 100, 1, "assets/wiki/Tsoureki_block.png", "Bakes one loaf after another."],
    ["cow", "IgnaCow", 1100, 8, "assets/characters/ignacow.png", "A cow with a very specific hobby."],
    ["pavlidis", "Pavlidis", 12000, 47, "assets/characters/pavlidis.png", "The pet has joined the production line."],
    ["brewery", "Xisia Brewery", 130000, 260, "assets/wiki/Bucketmilk.png", "Turns strange ingredients into dough."],
    ["kourtesidou", "Kourtesidou's Kitchen", 1.4e6, 1400, "assets/characters/kourtesidou.png", "Family recipes, industrial quantities."],
    ["lernea", "Lernea Igna's Bakery", 20e6, 7800, "assets/characters/lernea-igna.png", "The original family bakery."],
    ["workshop", "IgnaCraft Workshop", 330e6, 44000, "assets/wiki/Fermour_t.png", "Tools, blocks, and bread."],
    ["studio", "Igna Funk Studio", 5.1e9, 260000, "assets/wiki/Igna_funkrfiyktguijuhiy7yurfiui.png", "A beat you can bake to."],
    ["portal", "Tsoureki Portal", 75e9, 1.6e6, "assets/wiki/New_Projectdsda.png", "Imports loaves from stranger timelines."],
    ["night", "Midnight Bakery", 1.2e12, 10e6, "assets/wiki/Igna_tis_nixtiascgvxvbgfhtrrtthbgfgfgfgfgfg.png", "Keeps the ovens glowing after dark."],
    ["wither", "Wither Mill", 20e12, 65e6, "assets/wiki/Wither_tsourekgcxgbdfhuiop9afjusmdas,.png", "Grinds rare grain into powerful dough."],
    ["citadel", "Tsoureki Citadel", 400e12, 420e6, "assets/wiki/Toureki_armor.png", "A fortress whose walls are baked to perfection."],
    ["worldtree", "Mousia Worldtree", 9e15, 2.8e9, "assets/wiki/Mousia.png", "Its branches bear fruit in every timeline."]
  ].map(([id, name, base, cps, image, description]) => ({id, name, base, cps, image, description}));

  const upgrades = [
    ...[50, 500, 5000, 50000, 500000, 5e7, 5e9, 5e12].map((cost, i) => ({id:`click${i}`, name:["Better Kneading", "Golden Fingertips", "Double-Ended Rolling Pin", "Turbo Dough", "Legendary Click", "Meteoric Mixer", "Galactic Grip", "Hands of Igna" ][i], description:`Clicks are ${[2,2,3,5,10,2,3,5][i]}× stronger.`, cost, type:"click", effect:"click", mult:[2,2,3,5,10,2,3,5][i], req:{clicks:[25,100,500,2500,10000,25000,100000,500000][i]}, image:["assets/wiki/Tsoureki_t.png","assets/wiki/ignas-sword.png","assets/wiki/Toureki_armor.png","assets/wiki/Fermour_t.png","assets/wiki/Wither_tsourekgcxgbdfhuiop9afjusmdas,.png","assets/wiki/New_Projectdsda.png","assets/wiki/Igna_tis_nixtiascgvxvbgfhtrrtthbgfgfgfgfgfg.png","assets/wiki/Wither_xisiadasfasfvsdvcsxvxcvcxvxcvzxfc.png"][i]})),
    ...buildings.flatMap((b, i) => [10,25,50].map((n,j) => ({id:`${b.id}_${n}`, name:`${b.name} ${["Efficiency", "Mastery", "Mythic recipe"][j]}`, description:`${b.name} production ×2.`, cost:b.base*(n*5)*(j+1), type:"building", effect:b.id, mult:2, req:{building:b.id, amount:n}, image:b.image}))),
    ...buildings.slice(0,8).map((b,i) => ({id:`syn_${b.id}`,name:`${b.name} synergy`,description:`${b.name} gains +1% production per ${i+1} other producers.`,cost:1e6*(i+1),type:"synergy",effect:b.id,mult:.01,perOther:i+1,req:{building:b.id,amount:1},image:b.image})),
    ...[
      ["research_1","Mousia Starter",25000,"Music lifts all production ×1.5.","assets/wiki/Mousia.png"],
      ["research_2","Tsoureki Armor",2500000,"Protects every loaf. All production ×1.5.","assets/wiki/Toureki_armor.png"],
      ["research_3","Withered Recipe",2.5e9,"A risky recipe. All production ×1.5.","assets/wiki/Wither_tsourekgcxgbdfhuiop9afjusmdas,.png"],
      ["research_4","Night Disc",1e12,"The bakery never sleeps. All production ×1.5.","assets/wiki/Igna_tis_nixtiascgvxvbgfhtrrtthbgfgfgfgfgfg.png"],
      ["research_5","Wither Xisia",1e15,"Distilled Xisia multiplies production ×1.5.","assets/wiki/Wither_xisiadasfasfvsdvcsxvxcvcxvxcvzxfc.png"],
      ["research_6","Mousia Constellation",1e18,"All production ×1.35.","assets/wiki/Mousia.png"],
      ["research_7","Midnight Recipe",1e21,"All production ×1.35.","assets/wiki/Igna_tis_nixtiascgvxvbgfhtrrtthbgfgfgfgfgfg.png"],
      ["research_8","Worldtree Starter",1e24,"All production ×1.35.","assets/wiki/Lerneaigna.png"]
    ].map(([id,name,cost,description,image])=>({id,name,cost,description,type:"season",effect:"global",mult:Number(id.split("_")[1])>=6?1.35:1.5,req:{total:cost*2},image}))
  ];

  const customizationItems=[
    {id:"theme_classic",slot:"theme",category:"theme",name:"Original Crust",description:"The familiar bakery palette.",cost:0,image:icon},
    {id:"theme_mousia",slot:"theme",category:"theme",name:"Mousia Grove",description:"Deep garden greens with warm golden lettering.",cost:250000,image:"assets/wiki/Mousia.png"},
    {id:"theme_night",slot:"theme",category:"theme",name:"Igna After Dark",description:"Midnight plum, moonlight, and a sleepy bakery glow.",cost:12000000,image:"assets/wiki/Igna_tis_nixtiascgvxvbgfhtrrtthbgfgfgfgfgfg.png"},
    {id:"theme_xisia",slot:"theme",category:"theme",name:"Xisia Tides",description:"A bright teal market washed in ocean blues.",cost:750000000,image:"assets/wiki/Bucketmilk.png"},
    {id:"theme_wither",slot:"theme",category:"theme",name:"Wither Storm",description:"Smoky violet panels and a dangerous red-gold glow.",cost:40000000000,image:"assets/wiki/Wither_xisiadasfasfvsdvcsxvxcvcxvxcvzxfc.png"},
    {id:"theme_galaxy",slot:"theme",category:"theme",name:"Igna Galaxy",description:"Cosmic indigo with star-bright highlights.",cost:2500000000000,image:"assets/wiki/New_Projectdsda.png"},
    {id:"theme_golden",slot:"theme",category:"theme",name:"Royal Tsoureki",description:"A lavish gold-and-umber palace bakery.",cost:200000000000000,image:"assets/wiki/Toureki_armor.png"},
    {id:"loaf_classic",slot:"loaf",category:"loaf",name:"Plain Loaf",description:"The original oven-fresh tsoureki.",cost:0,image:icon},
    {id:"loaf_honey",slot:"loaf",category:"loaf",name:"Honey Glaze",description:"A glossy amber finish for the big loaf.",cost:100000,image:"assets/wiki/Tsoureki_t.png"},
    {id:"loaf_mousia",slot:"loaf",category:"loaf",name:"Mousia Sprout",description:"A lively green tint with a leafy shine.",cost:8500000,image:"assets/wiki/Mousia.png"},
    {id:"loaf_xisia",slot:"loaf",category:"loaf",name:"Xisia Prism",description:"A cool blue-violet market shimmer.",cost:600000000,image:"assets/wiki/Bucketmilk.png"},
    {id:"loaf_wither",slot:"loaf",category:"loaf",name:"Wither-Bitten",description:"A shadowy crust with a spectral purple edge.",cost:25000000000,image:"assets/wiki/Wither_tsourekgcxgbdfhuiop9afjusmdas,.png"},
    {id:"loaf_star",slot:"loaf",category:"loaf",name:"Star Baker",description:"A celestial glow for the most expensive breakfast.",cost:90000000000000,image:"assets/wiki/New_Projectdsda.png"},
    {id:"aura_classic",slot:"aura",category:"aura",name:"Crumb Trail",description:"The classic little crumbs on each click.",cost:0,image:icon},
    {id:"aura_gold",slot:"aura",category:"aura",name:"Golden Flakes",description:"Turn click particles into warm gold sparkles.",cost:500000,image:"assets/wiki/Toureki_armor.png"},
    {id:"aura_arcane",slot:"aura",category:"aura",name:"Spell Sparks",description:"Cool violet-blue magic follows each click.",cost:35000000,image:"assets/wiki/Fermour_t.png"},
    {id:"aura_petals",slot:"aura",category:"aura",name:"Mousia Petals",description:"Bright garden petals burst from the loaf.",cost:4500000000,image:"assets/wiki/Mousia.png"},
    {id:"aura_wither",slot:"aura",category:"aura",name:"Wither Embers",description:"Dark red embers scatter across the bakery.",cost:350000000000,image:"assets/wiki/Wither_xisiadasfasfvsdvcsxvxcvcxvxcvzxfc.png"},
    {id:"aura_cosmic",slot:"aura",category:"aura",name:"Cosmic Dust",description:"A shimmering blue star trail with every tap.",cost:30000000000000,image:"assets/wiki/New_Projectdsda.png"},
    {id:"frame_classic",slot:"frame",category:"frame",name:"Bakery Frame",description:"The standard wooden bakery panels.",cost:0,image:"assets/ui/kenney-adventure/panel_brown_dark.png"},
    {id:"frame_rustic",slot:"frame",category:"frame",name:"Rustic Oak",description:"Dark timber edges and a warm counter glow.",cost:2500000,image:"assets/ui/kenney-adventure/panel_brown.png"},
    {id:"frame_mousia",slot:"frame",category:"frame",name:"Mousia Carving",description:"Forest-green edges with a soft leaf glow.",cost:125000000,image:"assets/wiki/Mousia.png"},
    {id:"frame_xisia",slot:"frame",category:"frame",name:"Xisia Glass",description:"An icy teal border for market royalty.",cost:10000000000,image:"assets/wiki/Bucketmilk.png"},
    {id:"frame_void",slot:"frame",category:"frame",name:"Nether Crust",description:"Deep violet edges from beyond the oven.",cost:900000000000,image:"assets/wiki/Wither_tsourekgcxgbdfhuiop9afjusmdas,.png"},
    {id:"frame_royal",slot:"frame",category:"frame",name:"Igna's Royal Seal",description:"The grandest golden frame in the multiverse.",cost:800000000000000,image:"assets/wiki/Toureki_armor.png"}
  ];
  const customizationDefaults={owned:["theme_classic","loaf_classic","aura_classic","frame_classic"],theme:"theme_classic",loaf:"loaf_classic",aura:"aura_classic",frame:"frame_classic",spent:0,applies:0};
  const customizationPurchaseCount=s=>(s.customizations?.owned||[]).filter(id=>customizationItems.some(item=>item.id===id&&item.cost>0)).length;

  const achievements=[];
  const addAchievement=(id,name,description,target,progress,image=icon)=>achievements.push({id,name,description,target,progress,image});
  const bakedMilestones=[["first","First Crumb",1],["ten_loaves","A Little Snack",10],["hundred","A Snack",100],["thousand","Small Bakery",1e3],["ten_thousand","Bread Box",1e4],["hundred_thousand","Neighborhood Bakery",1e5],["million","Bread Magnate",1e6],["ten_million","Bread District",1e7],["hundred_million","Bread Country",1e8],["billion","Igna Economics",1e9],["ten_billion","Golden Grain",1e10],["hundred_billion","Loaf Tycoon",1e11],["trillion","The Bread Dimension",1e12],["ten_trillion","Cosmic Crumb",1e13],["quadrillion","Beyond the Bakery",1e15]];
  bakedMilestones.forEach(([id,name,n])=>addAchievement(id,name,`Bake ${n.toLocaleString()} tsoureki in total.`,n,s=>s.totalBaked));
  [["run_million","One Busy Run",1e6],["run_billion","A Legendary Batch",1e9],["run_trillion","The Long Bake",1e12]].forEach(([id,name,n])=>addAchievement(id,name,`Bake ${n.toLocaleString()} tsoureki in one run.`,n,s=>s.runBaked));
  const clickGoals=[["click_once","One Tap",1],["click100","Busy Baker",100],["click1000","Fast Hands",1e3],["click10000","Hands of Dough",1e4],["click100000","Clickstorm",1e5],["clickMillion","Finger Legend",1e6],["clickTenMillion","The Clickening",1e7]];
  clickGoals.forEach(([id,name,n])=>addAchievement(id,name,`Click the tsoureki ${n.toLocaleString()} times.`,n,s=>s.clicks));
  buildings.forEach(b=>[[1,`First ${b.name}`],[10,`${b.name} Line`],[25,`${b.name} Fleet`],[50,`${b.name} Empire`],[100,`${b.name} Beyond Counting`],[250,`${b.name} Singularity`]].forEach(([n,name],i)=>addAchievement(i===0?`own_${b.id}`:`own_${b.id}_${n}`,name,`Own ${n} ${b.name}${n===1?"":"s"}.`,n,s=>owned(b.id,s),b.image)));
  [[10,"A Proper Bakery"],[25,"The Factory Floor"],[50,"Industrial Dough"],[100,"A City of Bakeries"],[250,"Producer Planet"],[500,"The Loaf Machine"],[1000,"Everywhere You Look"]].forEach(([n,name])=>addAchievement(`producers_${n}`,name,`Own ${n} producers in total.`,n,s=>buildings.reduce((sum,b)=>sum+owned(b.id,s),0)));
  [[1,"First Improvement"],[5,"Recipe Collector"],[10,"Research Baker"],[25,"Upgrade Enthusiast"],[40,"Perfected Bakery"],[48,"Every Trick in the Book"]].forEach(([n,name])=>addAchievement(`upgrades_${n}`,name,`Purchase ${n} ordinary upgrades across all runs.`,n,s=>s.upgradesBoughtTotal||0));
  [[1,"Green Thumb"],[10,"Garden Harvest"],[50,"Orchard Keeper"],[100,"Legendary Gardener"]].forEach(([n,name])=>addAchievement(`harvests_${n}`,name,`Harvest ${n} crops across all runs.`,n,s=>s.lifetimeHarvests||0));
  [[1,"Market Regular"],[10,"Market Maker"],[50,"Bread Broker"],[250,"Xisia Exchange Tycoon"]].forEach(([n,name])=>addAchievement(`trades_${n}`,name,`Complete ${n} market trades.`,n,s=>s.marketTrades||0));
  [[1,"Abracadough"],[10,"Spell Slinger"],[50,"Master of Mousia"],[100,"The Great Baker Magus"]].forEach(([n,name])=>addAchievement(`spells_${n}`,name,`Cast ${n} spells.`,n,s=>s.spellsCast||0));
  [[1,"Second Batch"],[2,"Back for Seconds"],[5,"Cycle of Dough"],[10,"Reborn Baker"],[25,"Keeper of Igna Land"]].forEach(([n,name])=>addAchievement(`ascensions_${n}`,name,`Ascend ${n} time${n===1?"":"s"}.`,n,s=>s.ascensions||0));
  [[1,"First Star"],[10,"Constellation Keeper"],[50,"Legendary Sky"],[100,"The Igna Galaxy"],[500,"Universe of Legends"]].forEach(([n,name])=>addAchievement(`legends_${n}`,name,`Earn ${n} Igna Legends across all ascensions.`,n,s=>s.legendTotalEarned||0));
  [[1,"A New Patch of Green"],[3,"Garden Architect"],[6,"Garden of Worlds"]].forEach(([n,name])=>addAchievement(`garden_level_${n}`,name,`Grow the garden to level ${n}.`,n,s=>s.garden.level));
  [[10,"Ten Green Fingers"],[15,"Mousia Orchard"],[25,"Garden Between Worlds"]].forEach(([n,name])=>addAchievement(`garden_level_${n}`,name,`Grow the garden to level ${n}.`,n,s=>s.garden.level,"assets/wiki/Mousia.png"));
  [[500,"Market Cartographer"],[1000,"Xisia Magnate"],[2500,"The Grand Exchange"]].forEach(([n,name])=>addAchievement(`trades_${n}`,name,`Complete ${n} market trades.`,n,s=>s.marketTrades||0,"assets/wiki/Bucketmilk.png"));
  [[250,"Archmage Baker"],[500,"Keeper of the Spellbook"],[1000,"A Thousand Incantations"]].forEach(([n,name])=>addAchievement(`spells_${n}`,name,`Cast ${n} spells.`,n,s=>s.spellsCast||0,"assets/wiki/Fermour_t.png"));
  [[50,"The Second Galaxy"],[100,"Igna Multiverse"],[250,"The Infinite Bakery"]].forEach(([n,name])=>addAchievement(`ascensions_${n}`,name,`Ascend ${n} times.`,n,s=>s.ascensions||0,"assets/wiki/New_Projectdsda.png"));
  [[75,"Upgrade Collector"],[100,"Bakery Engineer"],[150,"Recipe Perfectionist"]].forEach(([n,name])=>addAchievement(`upgrades_${n}`,name,`Purchase ${n} ordinary upgrades across all runs.`,n,s=>s.upgradesBoughtTotal||0,"assets/wiki/Toureki_armor.png"));
  [[1e15,"Quadrillion Baker"],[1e18,"Quintillion Kitchen"],[1e21,"Sextillion Starbread"],[1e24,"Septillion Sourdough"],[1e27,"The Bread Beyond"]].forEach(([n,name])=>addAchievement(`baked_${n}`,name,`Bake ${n.toLocaleString()} tsoureki in total.`,n,s=>s.totalBaked,"assets/wiki/Wither_xisiadasfasfvsdvcsxvxcvcxvxcvzxfc.png"));
  [[5,"The Producer Parade"],[10,"Bakery Universe"],[14,"Across Every Timeline"]].forEach(([n,name])=>addAchievement(`building_types_${n}`,name,`Own at least one of ${n} different producer types.`,n,s=>buildings.filter(b=>owned(b.id,s)>0).length,"assets/wiki/New_Projectdsda.png"));
  [[1,"First Forge"],[2,"Oddities Collector"],[4,"IgnaCraft Artisan"]].forEach(([n,name])=>addAchievement(`workshop_${n}`,name,`Forge ${n} permanent workshop relic${n===1?"":"s"}.`,n,s=>s.workshopCrafts||0,"assets/wiki/Fermour_t.png"));
  [[1,"First Wager"],[25,"Table Regular"],[100,"House Whisperer"]].forEach(([n,name])=>addAchievement(`casino_${n}`,name,`Play ${n} casino games with tsoureki.`,n,s=>s.casino?.plays||0,"assets/wiki/Tsoureki_t.png"));
  addAchievement("style_first","Freshly Repainted","Buy your first paid cosmetic in the Style Lab.",1,s=>customizationPurchaseCount(s),"assets/wiki/Toureki_armor.png");
  addAchievement("style_3","A Little Drip","Own 3 paid game cosmetics.",3,s=>customizationPurchaseCount(s),"assets/wiki/Mousia.png");
  addAchievement("style_8","Bakery Makeover","Own 8 paid game cosmetics.",8,s=>customizationPurchaseCount(s),"assets/wiki/Bucketmilk.png");
  addAchievement("style_15","The Whole Bakery","Own 15 paid game cosmetics.",15,s=>customizationPurchaseCount(s),"assets/wiki/Toureki_armor.png");
  addAchievement("style_themes","Palette Collector","Own all 7 game themes, including the classic look.",7,s=>(s.customizations?.owned||[]).filter(id=>id.startsWith("theme_")).length,"assets/wiki/New_Projectdsda.png");
  [[5,"Style Switcher"],[20,"Lookbook Legend"],[50,"Never the Same Bakery"]].forEach(([n,name])=>addAchievement(`style_applies_${n}`,name,`Equip a different cosmetic ${n} times.`,n,s=>s.customizations?.applies||0,"assets/wiki/Igna_funkrfiyktguijuhiy7yurfiui.png"));
  [[1000000000,"Luxury Crumbs",1e9],[1000000000000,"Tsoureki Fashion Tycoon",1e12],[100000000000000,"The Most Expensive Look",1e14]].forEach(([n,name,target])=>addAchievement(`style_spent_${n}`,name,`Spend ${target.toLocaleString()} tsoureki on cosmetics.`,target,s=>s.customizations?.spent||0,"assets/wiki/Toureki_armor.png"));

  const crops = [
    {id:"plain",name:"Tsoureki Sprout",image:"assets/wiki/Tsoureki_t.png",cost:1000,time:30,bonus:0.01},
    {id:"mousia",name:"Mousia Vine",image:"assets/wiki/Mousia.png",cost:5000,time:60,bonus:0.025},
    {id:"xisia",name:"Xisia Root",image:"assets/wiki/Bucketmilk.png",cost:25000,time:120,bonus:0.05},
    {id:"wither",name:"Wither Loaf",image:"assets/wiki/Wither_tsourekgcxgbdfhuiop9afjusmdas,.png",cost:100000,time:240,bonus:0.09},
    {id:"armor",name:"Armored Grain",image:"assets/wiki/Toureki_armor.png",cost:500000,time:360,bonus:0.13},
    {id:"night",name:"Night Mousia",image:"assets/wiki/Igna_tis_nixtiascgvxvbgfhtrrtthbgfgfgfgfgfg.png",cost:2500000,time:600,bonus:0.18},
    {id:"portal",name:"Portal Seed",image:"assets/wiki/New_Projectdsda.png",cost:15000000,time:900,bonus:0.24},
    {id:"witherxisia",name:"Withered Xisia",image:"assets/wiki/Wither_xisiadasfasfvsdvcsxvxcvcxvxcvzxfc.png",cost:100000000,time:1200,bonus:0.32},
    {id:"tree",name:"Worldtree Shoot",image:"assets/wiki/Lerneaigna.png",cost:1e9,time:1800,bonus:0.42},
    {id:"golden",name:"Golden Tsoureki Flower",image:"assets/clicker/tsoureki.png",cost:1e10,time:2400,bonus:0.55}
  ];
  const marketGoods = [
    {id:"mousia",name:"Mousia",image:"assets/wiki/Mousia.png",base:8},
    {id:"milk",name:"Xisia Milk",image:"assets/wiki/Bucketmilk.png",base:13},
    {id:"armor",name:"Tsoureki Armor",image:"assets/wiki/Toureki_armor.png",base:22},
    {id:"disc",name:"Igna Funk Disc",image:"assets/wiki/Igna_funkrfiyktguijuhiy7yurfiui.png",base:35},
    {id:"armor_shard",name:"Tsoureki Armor Shard",image:"assets/wiki/Toureki_armor.png",base:48},
    {id:"night",name:"Nightfall Record",image:"assets/wiki/Igna_tis_nixtiascgvxvbgfhtrrtthbgfgfgfgfgfg.png",base:64},
    {id:"wither",name:"Withered Grain",image:"assets/wiki/Wither_tsourekgcxgbdfhuiop9afjusmdas,.png",base:82},
    {id:"portal",name:"Portal Compass",image:"assets/wiki/New_Projectdsda.png",base:105},
    {id:"worldtree",name:"Worldtree Seed",image:"assets/wiki/Lerneaigna.png",base:135},
    {id:"xisia",name:"Wither Xisia Crystal",image:"assets/wiki/Wither_xisiadasfasfvsdvcsxvxcvcxvxcvzxfc.png",base:175},
    {id:"pavlidis",name:"Pavlidis Keepsake",image:"assets/wiki/Pavlidis.png",base:220},
    {id:"trident",name:"Igna's Trident Shard",image:"assets/wiki/New_Projectdsda.png",base:280},
    {id:"egg",name:"Igna's Egg Fragment",image:"assets/wiki/Tsoureki_t.png",base:340},
    {id:"fermouar",name:"Fermouar Gear",image:"assets/wiki/Fermour_t.png",base:420},
    {id:"beard",name:"IgnaCow Beard Fiber",image:"assets/wiki/Ignacowtex.png",base:500}
  ];
  function marketPriceAt(good, timestamp) {
    let seed=(Math.floor(timestamp/60000)^[...good.id].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),2166136261))>>>0;
    seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
    const fraction=(seed>>>0)/4294967296;
    return Math.max(1,Math.round(good.base*(.65+fraction*1.4)));
  }
  function catchUpMarket(s, now) {
    const elapsed=Math.max(0,(now-(s.lastSaved||now))/1000), first=Math.max(1,Math.min(60,Number(s.marketTick)||60));
    const updates=elapsed<first?0:1+Math.floor((elapsed-first)/60), recent=Math.min(updates,10080), startIndex=updates-recent;
    for (const good of marketGoods) {
      const history=Array.isArray(s.marketHistory[good.id])?s.marketHistory[good.id]:[];
      s.marketHistory[good.id]=history;
      for (let i=startIndex;i<updates;i++) {
        const timestamp=Math.round((s.lastSaved||now)*1+(first+i*60)*1000), price=marketPriceAt(good,timestamp);
        s.marketPrices[good.id]=price;history.push([timestamp,price]);
      }
      while(history.length&&history[0][0]<now-604800000)history.shift();
    }
    s.marketTick=updates?60-((elapsed-first)%60):first-elapsed;
    if(s.marketTick<.01)s.marketTick=60;
  }
  const spells = [
    {id:"rush",name:"Dough Rush",cost:25,description:"Production ×2 for 25 seconds. Replaces any active spell boost.",image:"assets/wiki/Fermour_t.png"},
    {id:"hand",name:"Golden Hand",cost:25,description:"Click power ×5 for 30 seconds.",image:"assets/wiki/ignas-sword.png"},
    {id:"bounty",name:"Loaf Bounty",cost:45,description:"Instantly collect 3 minutes of production.",image:icon},
    {id:"glaze",name:"Golden Glaze",cost:55,description:"Click power ×2 and production ×1.25 for 35 seconds. Replaces any active spell boost.",image:"assets/wiki/Toureki_armor.png"},
    {id:"harvest",name:"Instant Harvest",cost:18,description:"Finish every growing garden crop immediately.",image:"assets/wiki/Mousia.png"},
    {id:"meteor",name:"Tsoureki Meteor",cost:100,description:"Collect 5 minutes of production instantly.",image:"assets/wiki/New_Projectdsda.png"},
    {id:"fortune",name:"Fortune Crumb",cost:12,description:"Collect 2 minutes of production and double clicks for 20 seconds.",image:"assets/wiki/Wither_tsourekgcxgbdfhuiop9afjusmdas,.png"},
    {id:"mousia",name:"Mousia Harmony",cost:75,description:"Production ×1.5 for 60 seconds. Replaces any active spell boost.",image:"assets/wiki/Igna_funkrfiyktguijuhiy7yurfiui.png"},
    {id:"xisia",name:"Xisia Surge",cost:120,description:"Production ×2.5 for 15 seconds. Replaces any active spell boost.",image:"assets/wiki/Wither_xisiadasfasfvsdvcsxvxcvcxvxcvzxfc.png"},
    {id:"beard",name:"Bearded Cow's Blessing",cost:32,description:"Click power ×3 for 25 seconds. The cow is not impressed.",image:"assets/wiki/Ignacowtex.png"},
    {id:"kastro",name:"Kastro Echo",cost:48,description:"Production ×1.4 for 120 seconds. Kourtesidou is still angry.",image:"assets/wiki/Kourtesidou.png"},
    {id:"funk",name:"Igna Funk Remix",cost:65,description:"Collect 4 minutes of production and production ×1.3 for 45 seconds.",image:"assets/wiki/Igna_funkrfiyktguijuhiy7yurfiui.png"},
    {id:"eggspell",name:"Egg of Igna",cost:90,description:"Collect 8 minutes of production. A suspiciously efficient breakfast.",image:"assets/wiki/Tsoureki_t.png"}
  ];
  const workshopRecipes=[
    {id:"mousia_charm",name:"Mousia Charm",image:"assets/wiki/Mousia.png",requires:{mousia:3},money:2500,description:"A carved Mousia token. Permanently increases production by 6%.",effect:"Production ×1.06",cps:1.06},
    {id:"xisia_beard",name:"Xisia Beard Buckle",image:"assets/wiki/Bucketmilk.png",requires:{milk:2,beard:1},money:25000,description:"A tiny bucket buckle woven with cow beard fiber. Permanently increases click power by 12%.",effect:"Click power ×1.12",click:1.12},
    {id:"trident_core",name:"Trident Core",image:"assets/wiki/New_Projectdsda.png",requires:{trident:1,armor_shard:2},money:250000,description:"A humming fragment of Igna's Trident. Permanently increases production by 10%.",effect:"Production ×1.10",cps:1.10},
    {id:"egg_compass",name:"Egg Compass",image:"assets/wiki/Tsoureki_t.png",requires:{egg:1,worldtree:1},money:2500000,description:"A compass that points toward Igna's Egg. Permanently increases click power by 20%.",effect:"Click power ×1.20",click:1.20}
  ];
  const legendUpgrades = [
    {id:"legacy_click",name:"Eternal Fingers",cost:2,unlock:0,tier:"First Sparks",description:"Your clicks permanently deal ×2 damage.",image:"assets/wiki/ignas-sword.png"},
    {id:"legacy_cps",name:"Infinite Oven",cost:3,unlock:0,tier:"First Sparks",description:"All automatic production is permanently ×2.",image:"assets/wiki/Tsoureki_block.png"},
    {id:"legacy_start",name:"Pocket Starter",cost:1,unlock:0,tier:"First Sparks",description:"Begin each new run with 1,000 tsoureki.",image:"assets/wiki/Tsoureki_t.png"},
    {id:"legacy_oven",name:"A Warm Welcome",cost:4,unlock:2,tier:"First Sparks",description:"Begin each new run with one Tsoureki Oven.",image:"assets/wiki/Tsoureki_block.png"},
    {id:"legacy_garden",name:"Green Afterlife",cost:5,unlock:3,tier:"Growing Constellation",description:"The Garden is unlocked and starts with one extra level after each ascension.",image:"assets/wiki/Mousia.png"},
    {id:"legacy_xisia",name:"Xisia Inheritance",cost:4,unlock:3,tier:"Growing Constellation",description:"Begin each new run with 5 Xisia.",image:"assets/wiki/Bucketmilk.png"},
    {id:"legacy_sun",name:"Sunlit Dough",cost:6,unlock:5,tier:"Growing Constellation",description:"All automatic production is permanently ×1.5.",image:"assets/wiki/Toureki_armor.png"},
    {id:"legacy_golden",name:"Golden Touch",cost:5,unlock:5,tier:"Growing Constellation",description:"Clicks are permanently ×3 stronger.",image:"assets/wiki/ignas-sword.png"},
    {id:"legacy_legends",name:"Legendary Lineage",cost:8,unlock:8,tier:"Igna Galaxy",description:"Each Igna Legend gives 10% production instead of 5%.",image:"assets/wiki/Igna_funkrfiyktguijuhiy7yurfiui.png"},
    {id:"legacy_bakery",name:"Multiversal Bakery",cost:10,unlock:10,tier:"Igna Galaxy",description:"All producers make 25% more tsoureki.",image:"assets/characters/lernea-igna.png"},
    {id:"legacy_achievement",name:"Trophy Momentum",cost:12,unlock:12,tier:"Igna Galaxy",description:"Every 10 achievements grant +1% automatic production.",image:"assets/wiki/Mousia.png"},
    {id:"legacy_ascend",name:"Star Map",cost:15,unlock:15,tier:"Igna Galaxy",description:"Gain 25% more Igna Legends when ascending.",image:"assets/wiki/New_Projectdsda.png"},
    {id:"legacy_offline",name:"Timeless Bakery",cost:18,unlock:20,tier:"Outer Realms",description:"Offline production can accumulate for up to 24 hours instead of 8.",image:"assets/wiki/Wither_xisiadasfasfvsdvcsxvxcvcxvxcvzxfc.png"},
    {id:"legacy_slot",name:"Garden Beyond Time",cost:20,unlock:20,tier:"Outer Realms",description:"Start each new run with an extra empty garden plot.",image:"assets/wiki/Wither_tsourekgcxgbdfhuiop9afjusmdas,.png"},
    {id:"legacy_crust",name:"Eternal Crust",cost:7,unlock:4,tier:"Growing Constellation",description:"Clicks are permanently 25% stronger.",image:"assets/wiki/ignas-sword.png"},
    {id:"legacy_mousia",name:"Mousia Constellation",cost:11,unlock:9,tier:"Igna Galaxy",description:"All automatic production is permanently 12% stronger.",image:"assets/wiki/Mousia.png"},
    {id:"legacy_lucky",name:"Lucky Crumb",cost:8,unlock:6,tier:"Growing Constellation",description:"Slightly improves your odds at the casino coin and dice tables.",image:"assets/wiki/Tsoureki_t.png"},
    {id:"legacy_payline",name:"Golden Payline",cost:13,unlock:11,tier:"Igna Galaxy",description:"Improves the casino's two-symbol and triple slot payouts.",image:"assets/wiki/Toureki_armor.png"},
    {id:"legacy_safety",name:"Soft Landing",cost:17,unlock:15,tier:"Igna Galaxy",description:"When a casino bet loses, get 2% of the wager back.",image:"assets/wiki/Bucketmilk.png"},
    {id:"legacy_harvest",name:"Evergreen Mousia",cost:22,unlock:20,tier:"Outer Realms",description:"Garden crop bonuses can grow 25% higher each run.",image:"assets/wiki/Lerneaigna.png"}
  ];

  const $ = id => document.getElementById(id);
  const fresh = () => ({money:0,totalBaked:0,runBaked:0,clicks:0,buildings:{},bought:[],upgradesBoughtTotal:0,achievements:[],legends:0,legendTotalEarned:0,legendBought:[],ascensions:0,marketWallet:0,holdings:{},marketPrices:{},marketHistory:{},marketTick:60,garden:{level:0,harvests:0,plots:[null,null],unlocked:false},craftedRelics:[],workshopCrafts:0,lifetimeHarvests:0,xisia:0,marketTrades:0,spellsCast:0,casino:{plays:0,wagered:0,paidOut:0,biggestWin:0,lastResult:""},redeemedCodes:[],spellUntil:0,spellType:"",buffUntil:0,buffType:"",eventAt:Date.now()+25000,activePage:"bakery",buyMode:"1",compact:true,reducedMotion:false,soundOn:true,soundVolume:0.45,musicAsked:false,musicOn:false,musicVolume:0.18,started:Date.now(),customizations:{...customizationDefaults,owned:[...customizationDefaults.owned]},lastSaved:Date.now()});
  let state = fresh();
  let page="bakery", filter="all", ticker;
  const safeNum = n => Number.isFinite(Number(n)) ? Math.max(0,Number(n)) : 0;
  const load = () => {
    try {
      let raw=durableSave;
      try {
        const localRaw=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");
        if(localRaw&&(!raw||Number(localRaw.lastSaved||0)>Number(raw.lastSaved||0)))raw=localRaw;
      }
      catch (error) {
        console.warn("Primary save is damaged; trying the recovery copy.", error);
        try { const backup=JSON.parse(localStorage.getItem(SAVE_BACKUP_KEY)||"null"); if(backup&&(!raw||Number(backup.lastSaved||0)>Number(raw.lastSaved||0)))raw=backup; }
        catch (backupError) { console.warn("Recovery save could not be read.", backupError); }
      }
      if(!raw){
        try { raw=JSON.parse(localStorage.getItem(SAVE_BACKUP_KEY)||"null"); }
        catch (error) { console.warn("Recovery save could not be read.", error); }
      }
      if(!raw)return;
      const s={...fresh(),...raw}; s.buildings={...fresh().buildings,...(raw.buildings||{})}; s.garden={...fresh().garden,...(raw.garden||{})};s.marketHistory={...fresh().marketHistory,...(raw.marketHistory||{})};s.casino={...fresh().casino,...(raw.casino||{})};
      s.customizations={...customizationDefaults,...(raw.customizations&&typeof raw.customizations==="object"?raw.customizations:{})};
      s.customizations.owned=[...new Set([...customizationDefaults.owned,...(Array.isArray(s.customizations.owned)?s.customizations.owned:[])])].filter(id=>customizationItems.some(item=>item.id===id));
      for(const slot of ["theme","loaf","aura","frame"]){const equipped=customizationItems.find(item=>item.id===s.customizations[slot]&&item.slot===slot&&s.customizations.owned.includes(item.id));s.customizations[slot]=equipped?.id||customizationDefaults[slot];}
      s.customizations.spent=safeNum(s.customizations.spent);s.customizations.applies=Math.floor(safeNum(s.customizations.applies));
      s.craftedRelics=Array.isArray(raw.craftedRelics)?raw.craftedRelics:[];s.workshopCrafts=safeNum(raw.workshopCrafts);
      s.redeemedCodes=Array.isArray(raw.redeemedCodes)?raw.redeemedCodes:[];
      if(raw.bought && Array.isArray(raw.bought)) s.bought=raw.bought;
      // Migrate the first prototype's three upgrades.
      if(raw.bought && !Array.isArray(raw.bought)){s.bought=[]; if(raw.bought.sword)s.bought.push("click0"); if(raw.bought.xisia)s.xisia+=1;}
      for(const k of ["money","totalBaked","runBaked","clicks","legends","marketWallet","xisia"])s[k]=safeNum(s[k]);
      const achievementAliases={garden:"harvests_1",market:"trades_1",spell:"spells_1",ascend:"ascensions_1",allclick:"click10000"};
      s.achievements=[...new Set((Array.isArray(s.achievements)?s.achievements:[]).map(id=>achievementAliases[id]||id).filter(id=>achievements.some(a=>a.id===id)))];
      s.legendTotalEarned=Math.max(safeNum(s.legendTotalEarned),safeNum(s.legends)+(s.legendBought||[]).reduce((sum,id)=>sum+(legendUpgrades.find(u=>u.id===id)?.cost||0),0));
      s.upgradesBoughtTotal=Math.max(safeNum(s.upgradesBoughtTotal),s.bought.length);
      s.lifetimeHarvests=Math.max(safeNum(s.lifetimeHarvests),safeNum(s.garden.harvests));
      const elapsed=Math.min(s.legendBought?.includes("legacy_offline")?24*3600:8*3600,Math.max(0,(Date.now()-(s.lastSaved||Date.now()))/1000));
      if(elapsed>2){const earned=getCpsFor(s)*elapsed;s.money+=earned;s.totalBaked+=earned;s.runBaked+=earned;}
      catchUpMarket(s,Date.now());
      state=s;
    } catch(e) { console.warn("Save could not be read",e); }
  };
  const save = () => {
    state.lastSaved=Date.now();
    try {
      const serialized=JSON.stringify(state);
      let localSaved=false;
      try {
        localStorage.setItem(SAVE_KEY,serialized); localSaved=true;
        const backupAt=Number(localStorage.getItem(SAVE_BACKUP_TIME_KEY))||0;
        if(Date.now()-backupAt>=60000){localStorage.setItem(SAVE_BACKUP_KEY,serialized);localStorage.setItem(SAVE_BACKUP_TIME_KEY,String(Date.now()));}
      } catch(e) { console.warn("Browser storage unavailable; using durable save storage.",e); }
      writeDurableSave(state).then(()=>{durableSave=JSON.parse(serialized);}).catch(e=>{console.warn("Durable save failed.",e);if(!localSaved)notice("Could not save. Export a backup from Settings.");});
    } catch(e) { notice("Could not save in this browser."); }
    $("save-time").textContent="Saved "+new Date(state.lastSaved).toLocaleTimeString();
  };
  function owned(id,s=state){return safeNum(s.buildings[id]);}
  function has(id,s=state){return s.bought.includes(id);}
  function getCpsFor(s){
    const base=buildings.reduce((total,b)=>{
      const tiers=s.bought.filter(id=>id.startsWith(`${b.id}_`)).length;
      const otherProducers=buildings.reduce((count,other)=>count+(other.id===b.id?0:owned(other.id,s)),0);
      const synergy=s.bought.reduce((mult,id)=>{
        const upgrade=upgrades.find(item=>item.id===id);
        if(upgrade?.type!=="synergy"||upgrade.effect!==b.id)return mult;
        return mult+Math.floor(otherProducers/upgrade.perOther)*upgrade.mult;
      },1);
      return total+owned(b.id,s)*b.cps*Math.pow(2,tiers)*synergy;
    },0);
    let global=s.bought.filter(id=>id.startsWith("research_")).reduce((mult,id)=>mult*(upgrades.find(item=>item.id===id)?.mult||1),1);
    if(s.legendBought?.includes("legacy_cps"))global*=2;
    if(s.legendBought?.includes("legacy_sun"))global*=1.5;
    if(s.legendBought?.includes("legacy_bakery"))global*=1.25;
    if(s.legendBought?.includes("legacy_mousia"))global*=1.12;
    if(s.legendBought?.includes("legacy_achievement"))global*=1+Math.floor((s.achievements?.length||0)/10)*.01;
    if(s.garden?.bonus)global*=1+Math.min(s.legendBought?.includes("legacy_harvest")?1.875:1.5,s.garden.bonus);
    for(const relic of workshopRecipes)if(relic.cps&&s.craftedRelics?.includes(relic.id))global*=relic.cps;
    const legends=s.legends?1+s.legends*(s.legendBought?.includes("legacy_legends") ? .1 : .05):1;
    const spellMult={rush:2,glaze:1.25,mousia:1.5,xisia:2.5,kastro:1.4,funk:1.3}[s.spellType]||1;
    return base*legends*global*Math.max(Date.now()<s.spellUntil?spellMult:1,Date.now()<s.buffUntil?2:1);
  }
  const cps=()=>getCpsFor(state);
  function clickPower(){let base=1;for(const u of upgrades.filter(x=>x.effect==="click"&&has(x.id)))base*=u.mult;if(state.legendBought.includes("legacy_click"))base*=2;if(state.legendBought.includes("legacy_golden"))base*=3;if(state.legendBought.includes("legacy_crust"))base*=1.25;for(const relic of workshopRecipes)if(relic.click&&state.craftedRelics.includes(relic.id))base*=relic.click;const spellClick={hand:5,glaze:2,fortune:2,beard:3}[state.spellType]||1;return base*(Date.now()<state.spellUntil?spellClick:1);}
  const fmt=n=>{n=safeNum(n);if(state.compact){const units=[[1e12,"T"],[1e9,"B"],[1e6,"M"],[1e3,"K"]];for(const [v,u]of units)if(n>=v)return(n/v).toFixed(n>=v*100?0:2).replace(/\.00$/,"")+u;}return Math.floor(n).toLocaleString();};
  const fmtSigned=n=>`${n>0?"+":n<0?"−":""}${fmt(Math.abs(n))}`;
  const fmtRate=n=>{n=safeNum(n);if(state.compact){const units=[[1e12,"T"],[1e9,"B"],[1e6,"M"],[1e3,"K"]];for(const [v,u]of units)if(n>=v)return(n/v).toFixed(n>=v*100?0:2).replace(/\.00$/,"")+u;}if(n>0&&n<1000)return Number(n.toFixed(2)).toLocaleString(undefined,{maximumFractionDigits:2});return Math.floor(n).toLocaleString();};
  const price=(b,n=1)=>{let count=owned(b.id);let total=0;for(let i=0;i<n;i++)total+=b.base*Math.pow(1.18,count+i);return total;};
  function notice(text){$("status").textContent=text;clearTimeout(notice.timer);notice.timer=setTimeout(()=>$("status").textContent="",3500);}
  const iconImg=(src,cls="")=>`<img class="item-icon ${cls}" src="${src}" alt="" loading="lazy">`;
  const escapeAttr=value=>String(value).replaceAll("&","&amp;").replaceAll("\"","&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  const spriteButton=(label,attrs="",tip="")=>{const plain=String(label).replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();return `<button class="sprite-button" ${attrs} data-tooltip="${escapeAttr(tip||plain)}">${label}</button>`;};
  const sounds={pop:new Audio("assets/sounds/pop-button.mp3"),achievement:new Audio("assets/sounds/success-achievement.mp3")};
  const musicTracks=["assets/sounds/galifexy.mp3","assets/sounds/igna-night.mp3","assets/sounds/igna-funk.mp3"];
  const backgroundMusic=new Audio();backgroundMusic.preload="none";backgroundMusic.loop=false;
  let musicQueue=[],lastMusicTrack="",musicNeedsGesture=false;
  backgroundMusic.addEventListener("ended",()=>{if(state.musicOn)playNextMusic();});
  function applyMusicVolume(){backgroundMusic.volume=Math.max(0,Math.min(1,state.musicVolume));}
  function chooseMusicTrack(){if(!musicQueue.length){musicQueue=[...musicTracks];for(let i=musicQueue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[musicQueue[i],musicQueue[j]]=[musicQueue[j],musicQueue[i]];}if(musicQueue.length>1&&musicQueue[0]===lastMusicTrack)[musicQueue[0],musicQueue[1]]=[musicQueue[1],musicQueue[0]];}lastMusicTrack=musicQueue.shift();return lastMusicTrack;}
  function playNextMusic(){if(!state.musicOn)return;backgroundMusic.src=chooseMusicTrack();applyMusicVolume();backgroundMusic.play().then(()=>{musicNeedsGesture=false;}).catch(()=>{musicNeedsGesture=true;});}
  function startMusic(chooseNewTrack=false){if(!state.musicOn)return;applyMusicVolume();if(chooseNewTrack||!backgroundMusic.src)backgroundMusic.src=chooseMusicTrack();backgroundMusic.play().then(()=>{musicNeedsGesture=false;}).catch(()=>{musicNeedsGesture=true;});}
  function stopMusic(){musicNeedsGesture=false;backgroundMusic.pause();backgroundMusic.currentTime=0;}
  document.addEventListener("pointerdown",()=>{if(state.musicOn&&musicNeedsGesture)startMusic();});
  document.addEventListener("keydown",()=>{if(state.musicOn&&musicNeedsGesture)startMusic();});
  Object.values(sounds).forEach(sound=>sound.preload="auto");
  let lastPop=0;
  let soundContext=null;
  function playSound(name){
    if(!state.soundOn||state.soundVolume<=0)return;
    if(name==="achievement"){
      const audio=sounds.achievement.cloneNode();audio.volume=Math.min(.18,state.soundVolume*.22);audio.play().catch(()=>{});return;
    }
    if(name==="menu"){
      const audio=sounds.pop.cloneNode();audio.volume=Math.min(.1,state.soundVolume*.13);audio.play().catch(()=>{});return;
    }
    const now=performance.now();if(name==="click"&&now-lastPop<50)return;if(name==="click")lastPop=now;
    try{
      const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
      soundContext??=new AudioCtx();if(soundContext.state==="suspended")soundContext.resume();
      const notes=name==="purchase"?[523.25,659.25,783.99]:name==="menu"?[440]:[587.33];
      const base=soundContext.currentTime;
      notes.forEach((hz,i)=>{const osc=soundContext.createOscillator(),gain=soundContext.createGain(),start=base+i*.055,duration=name==="purchase"?.095:.045;osc.type="sine";osc.frequency.setValueAtTime(hz,start);osc.frequency.exponentialRampToValueAtTime(hz*.78,start+duration);gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(state.soundVolume*(name==="purchase"?.09:.045),start+.008);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);osc.connect(gain);gain.connect(soundContext.destination);osc.start(start);osc.stop(start+duration+.01);});
    }catch(error){console.debug("Audio is unavailable",error);}
  }
  const menuNames={bakery:"Bakery",buildings:"Buildings",upgrades:"Upgrades",garden:"Garden",market:"Market",workshop:"Workshop",stylelab:"Style Lab",casino:"Casino",spellbook:"Spellbook",achievements:"Achievements",ascension:"Igna Land",stats:"Stats",options:"Settings"};
  const pageExplanations={
    bakery:"Bake by clicking the tsoureki, buying producers, and improving your production. Keep an eye out for the golden tsoureki bonus.",
    buildings:"Buy producers to bake tsoureki automatically. Their cost rises with each copy you own.",
    upgrades:"Improve clicks and production with upgrades. Filters help you find upgrades for different parts of the bakery.",
    garden:"Grow crops for production bonuses, tsoureki payouts, and Xisia. Expand the garden with extra plots.",
    market:"Exchange tsoureki for Xisia, then trade goods as their prices change.",
    workshop:"Buy rare IgnaCraft components from the Market, then forge permanent relics. Relics survive ascension.",
    stylelab:"Spend tsoureki on game-wide color themes, loaf skins, click particle auras, and interface frames. Bought cosmetics survive ascension, and the Achievements page tracks your collection.",
    casino:"Play the coin toss, dice table, and three-loaf slots with tsoureki. Every game uses in-game currency only, and its odds and payouts are shown.",
    spellbook:"Spend Xisia on timed boosts, instant loaves, and garden magic.",
    achievements:"Track long-term goals for baking, clicking, producers, upgrades, and the other game systems.",
    ascension:"Trade a completed run for Igna Legends and permanent upgrades in the prestige realm.",
    stats:"Review your current-run and all-time bakery progress.",
    options:"Adjust display, motion, sound, music, and save settings."
  };
  const pageHelpQuestions={
    bakery:[["How do I earn tsoureki?","Click the big tsoureki. Producers in the Store also bake automatically."],["How do I bake faster?","Buy producers and upgrades. Your automatic rate appears under your balance."]],
    buildings:[["How do I buy a producer?","Earn enough tsoureki, choose a Buy amount, then press Buy beside the producer."],["What does Buy Max do?","It buys as many copies of that producer as your balance can afford."]],
    upgrades:[["Why is an upgrade not available?","Keep clicking, baking, or buying the producer named by its requirement. Then the upgrade will appear here."],["Where do purchased upgrades go?","Their icons orbit the big tsoureki on the Bakery page."]],
    garden:[["How do I unlock the Garden?","Own 10 Tsoureki Ovens on the Buildings page."],["How do I get Xisia from the Garden?","Plant a seed, wait until it is ready, then press Harvest. Every harvest gives 1 Xisia and a production bonus."]],
    market:[["Where do I get Xisia?",`Press Exchange here to trade ${fmt(XISIA_EXCHANGE_COST)} tsoureki for 1 Xisia. Harvesting a Garden crop also gives 1 Xisia.`],["What can I do with Xisia?","Buy market goods here or spend it on spells in the Spellbook."],["How does trading work?","Buy a good when its price is low, then sell it if the price rises. Prices update every minute; held goods do not boost production."]],
    workshop:[["Where do I get components?","Buy Mousia, Xisia Milk, Trident Shards, Egg Fragments, and other materials in the Market."],["Do relics reset when I ascend?","No. Forged relics and their permanent bonuses survive ascension."],["Can I forge a relic more than once?","Each blueprint can be forged once per save. Components are consumed when you forge it."]],
    stylelab:[["What does the Style Lab change?","Themes recolor the whole game, loaf skins tint the main tsoureki, auras recolor click particles, and frames restyle page edges."],["Do bought styles survive ascension?","Yes. Your cosmetic collection and equipped look stay after an ascension."],["Do I pay again to equip a style?","No. Buy a style once, then equip it whenever you want for free."]],
    casino:[["Does the Casino use real money?","No. Wagers use only tsoureki in this save and have no cash value."],["How do I place a bet?","Choose a wager up to your current tsoureki, then choose a side or spin the slots."],["Do casino winnings count as baked tsoureki?","No. Gambling changes your balance but never increases baked totals or ascension progress."]],
    spellbook:[["Where do I get Xisia for spells?","Press Exchange on the Market page or harvest a crop in the Garden."],["How do I cast a spell?","Press Cast Spell beside one you can afford. Each spell description says whether it is timed or gives an instant reward."]],
    achievements:[["Do I need to claim achievements?","No. They unlock automatically when you reach their goals."],["Where can I see my progress?","Each locked achievement shows your current progress and its target on this page."]],
    ascension:[["How do I earn Igna Legends?","Bake at least 1 billion tsoureki in one run. This page shows how many Legends Ascend would give you."],["What does Ascend reset?","It resets current tsoureki, producers, regular upgrades, Garden, and Xisia. All-time baking, achievements, and Igna Land upgrades stay."]],
    stats:[["What does ‘this run’ mean?","It counts progress since your most recent ascension."],["What does ‘all-time’ mean?","It includes every run and remains after you ascend."]],
    options:[["How do I turn background music on or off?","Use the Background music toggle here. Music starts off; adjust its volume with the slider."],["How do I back up my game?","Choose Export save to download a backup, or Import save to load one. Progress and settings save automatically in this browser."]]
  };
  function installPageExplainers(){document.querySelectorAll(".page").forEach(section=>{const id=section.dataset.view,host=id==="bakery"?section.querySelector(".clicker-column"):section.querySelector(".page-heading > div");if(!host)return;const button=document.createElement("button");button.type="button";button.className="sprite-button page-explain";button.textContent="Explain this page";button.dataset.explainPage=id;button.setAttribute("aria-haspopup","dialog");host.append(button);});}
  function enrichTooltips(){
    document.querySelectorAll("button:not([data-tooltip]):not(#clicker):not(.page-explain),input:not([data-tooltip])").forEach(control=>{
      const label=control.getAttribute("aria-label")||control.textContent.replace(/\s+/g," ").trim()||control.labels?.[0]?.textContent.trim()||control.type||"control";
      control.dataset.tooltip=`${label}.`;
    });
    document.querySelectorAll(".building-row,.upgrade-row,.market-row,.spell-row,.achievement-row").forEach(row=>{
      const name=row.querySelector("h3")?.textContent.trim()||"Bakery item";
      const description=row.querySelector(".row-copy p")?.textContent.trim()||"";
      const priceText=row.querySelector(".row-buy span")?.textContent.trim()||"";
      if(row.matches(".building-row")){const b=buildings.find(item=>item.name===name);row.dataset.tooltip=`Adds ${fmtRate(b?.cps||0)} tsoureki per second automatically. New copies of this producer cost 18% more than the previous copy.`;}
      else if(row.matches(".upgrade-row")){const legendId=row.querySelector("[data-legend]")?.dataset.legend;const legend=legendUpgrades.find(item=>item.id===legendId);if(legend)row.dataset.tooltip="Permanent upgrade: this effect survives ascension. Its cost is paid in Igna Legends.";else{const id=row.querySelector("[data-upgrade]")?.dataset.upgrade;const item=upgrades.find(entry=>entry.id===id);const req=[];if(item?.req.building)req.push(`own ${item.req.amount} ${buildings.find(b=>b.id===item.req.building)?.name||"producers"}`);if(item?.req.clicks)req.push(`click ${fmt(item.req.clicks)} times`);if(item?.req.total)req.push(`bake ${fmt(item.req.total)} total tsoureki`);row.dataset.tooltip=req.length?`Unlock requirement: ${req.join(" and ")}. Once purchased, the upgrade stays active for this run.`:"Once purchased, the upgrade stays active for this run.";}}
      else if(row.matches(".market-row")){row.dataset.tooltip=row.querySelector("[data-exchange]")?`Trade ${fmt(XISIA_EXCHANGE_COST)} tsoureki for 1 Xisia. Xisia can buy market goods or cast spells.`:"A tradeable market good. Buy it when its price is low and sell it later if the price rises. Holding it does not increase production.";}
      else if(row.matches(".spell-row")){const spell=spells.find(s=>s.name===name);row.dataset.tooltip=`Casting spends the shown Xisia. ${spell?.description||description}`;}
      else if(row.matches(".achievement-row")){row.dataset.tooltip="Achievement progress updates automatically when you meet its goal. It is saved with your game.";}
      row.querySelectorAll("button").forEach(button=>{
        let action=button.textContent.trim();
        if(button.dataset.plant){const crop=crops.find(c=>c.id===button.dataset.crop);action=`Plant ${crop?.name||"seed"} for ${fmt(crop?.cost||0)} tsoureki; it grows for ${crop?.time||0} seconds and adds ${Math.round((crop?.bonus||0)*100)}% production.`;}
        else if(button.dataset.harvest!==undefined)action=`Harvest ${name} for a tsoureki payout and one Xisia.`;
        else if(button.dataset.marketBuy)action=`Buy one ${name} for ${fmt(state.marketPrices[button.dataset.marketBuy]||marketGoods.find(g=>g.id===button.dataset.marketBuy)?.base||0)} Xisia.`;
        else if(button.dataset.marketSell)action=`Sell one ${name} for the current Xisia price.`;
        else if(button.dataset.exchange)action=`Trade ${fmt(XISIA_EXCHANGE_COST)} tsoureki for 1 Xisia. Xisia pays for market goods and spells.`;
        else if(button.dataset.spell){const spell=spells.find(s=>s.id===button.dataset.spell);action=`Cast ${spell?.name||name}. ${spell?.description||""} Costs ${spell?.cost||0} Xisia.`;}
        else if(button.dataset.legend){const item=legendUpgrades.find(u=>u.id===button.dataset.legend);action=`Buy ${item?.name||name}. ${item?.description||""} Costs ${item?.cost||0} legends.`;}
        else if(button.dataset.buy){const b=buildings.find(x=>x.id===button.dataset.buy);action=`Buy ${name} for ${priceText}. Each makes ${fmtRate(b?.cps||0)} tsoureki per second.`;}
        else if(button.dataset.upgrade){const item=upgrades.find(u=>u.id===button.dataset.upgrade);action=`Buy ${name}. ${description} Costs ${fmt(item?.cost||0)} tsoureki.`;}
        button.dataset.tooltip=action;
      });
    });
    document.querySelectorAll(".amount-button").forEach(button=>{button.dataset.tooltip=button.dataset.amount==="max"?"Buy as many of the selected producer as your current balance allows.":`Set producer purchases to ${button.dataset.amount} at a time.`;});
    document.querySelectorAll(".upgrade-filter").forEach(button=>{const explanations={all:"Show every upgrade you can currently buy.",click:"Show upgrades that increase loaves earned per click.",building:"Show upgrades that multiply a specific producer's output.",synergy:"Show upgrades that boost a producer based on how many other producers you own.",season:"Show research upgrades that multiply production from every source."};button.dataset.tooltip=explanations[button.dataset.filter]||"Filter the available upgrades.";});
    document.querySelectorAll("[data-plant]").forEach(button=>{const crop=crops.find(item=>item.id===button.dataset.crop);if(crop)button.dataset.tooltip=`Plant ${crop.name} in this plot. It costs ${fmt(crop.cost)} tsoureki, takes ${Math.ceil(crop.time/60)} minutes to mature, then adds ${Math.round(crop.bonus*100)}% production for this run when harvested.`;});
    document.querySelectorAll("[data-harvest]").forEach(button=>{const plot=button.closest(".garden-plot"),crop=crops.find(item=>item.id===plot?.dataset.crop);if(crop)button.dataset.tooltip=`Harvest ${crop.name} for a tsoureki payout, one Xisia, and a ${Math.round(crop.bonus*100)}% production bonus for this run.`;});
    document.querySelectorAll(".garden-plot").forEach(plot=>{const crop=crops.find(item=>item.id===plot.dataset.crop);if(!crop){plot.dataset.tooltip="An empty garden plot. Choose a seed, pay its tsoureki cost, wait for it to grow, then harvest it for a bonus.";return;}plot.dataset.tooltip=plot.dataset.ready==="true"?`This crop is mature. Harvest it for a tsoureki payout, one Xisia, and a lasting ${Math.round(crop.bonus*100)}% production bonus this run.`:`This crop is growing. It will mature ${Math.ceil(crop.time/60)} minute${crop.time>=120?"s":""} after planting; leave it here while you use other pages, then harvest its rewards.`;});
    document.querySelectorAll(".stat-row").forEach(row=>{const label=row.querySelector("span")?.textContent||"Game statistic";const explanations={"Tsoureki this run":"Loaves earned since your last ascension.","All-time tsoureki":"Loaves earned across every run; this does not reset on ascension.","Current production":"Automatic loaves produced each second, before manual clicks.","Click power":"Loaves earned from one manual click.","Total clicks":"Number of times you have clicked the large tsoureki.","Buildings":"Total producers owned across all producer types.","Upgrades purchased":"Ordinary upgrades bought in this run.","Achievements":"Goals completed out of the total available.","Garden harvests":"Crops collected from the garden.","Igna Legends":"Permanent prestige currency earned through ascension.","Xisia":"Currency used to trade market goods and cast spells.","Local save":"Time progress was last saved in this browser."};row.dataset.tooltip=explanations[label]||"A saved statistic for your bakery.";});
  }
  let activeTooltipTarget=null;
  let pendingTooltipTarget=null,activeTooltipText="",pendingTooltipText="",tooltipTimer=0,pointerX=0,pointerY=0;
  function targetUnderPointer(text){const el=document.elementFromPoint(pointerX,pointerY)?.closest?.("[data-tooltip]");return el?.dataset.tooltip===text?el:null;}
  function positionTooltip(target,x,y){const bubble=$("tooltip"),rect=target.getBoundingClientRect();bubble.textContent=target.dataset.tooltip;bubble.hidden=false;const left=x==null?rect.left+rect.width/2:x+14;const top=y==null?rect.bottom+8:y+14;bubble.style.left=`${Math.max(8,Math.min(window.innerWidth-bubble.offsetWidth-8,left))}px`;bubble.style.top=`${Math.max(8,Math.min(window.innerHeight-bubble.offsetHeight-8,top))}px`;target.setAttribute("aria-describedby","tooltip");activeTooltipTarget=target;activeTooltipText=target.dataset.tooltip;}
  function reconcileTooltipAfterRender(){if(pendingTooltipTarget&&!pendingTooltipTarget.isConnected){pendingTooltipTarget=targetUnderPointer(pendingTooltipText);if(!pendingTooltipTarget)cancelTooltipDelay();}if(activeTooltipTarget&&!activeTooltipTarget.isConnected){const replacement=targetUnderPointer(activeTooltipText);if(replacement)positionTooltip(replacement,pointerX,pointerY);else hideTooltip();}}
  function cancelTooltipDelay(target){if(target&&pendingTooltipTarget!==target)return;clearTimeout(tooltipTimer);tooltipTimer=0;pendingTooltipTarget=null;pendingTooltipText="";}
  function hideTooltip(target){if(target&&activeTooltipTarget!==target)return;activeTooltipTarget?.removeAttribute("aria-describedby");activeTooltipTarget=null;activeTooltipText="";$("tooltip").hidden=true;}
  function scheduleTooltip(target,x,y,delay=1800){if(!target?.dataset.tooltip)return;pointerX=x??pointerX;pointerY=y??pointerY;if(pendingTooltipTarget===target||activeTooltipTarget===target)return;cancelTooltipDelay();hideTooltip();pendingTooltipTarget=target;pendingTooltipText=target.dataset.tooltip;const text=pendingTooltipText;tooltipTimer=setTimeout(()=>{if(pendingTooltipText!==text)return;const hovered=targetUnderPointer(text)|| (target.isConnected?target:null);pendingTooltipTarget=null;pendingTooltipText="";if(hovered)positionTooltip(hovered,pointerX,pointerY);},delay);}
  document.addEventListener("pointerover",e=>{pointerX=e.clientX;pointerY=e.clientY;const target=e.target.closest?.("[data-tooltip]");if(target)scheduleTooltip(target,e.clientX,e.clientY);});
  document.addEventListener("pointermove",e=>{pointerX=e.clientX;pointerY=e.clientY;if(pendingTooltipTarget?.contains(e.target))return;if(activeTooltipTarget?.contains(e.target))positionTooltip(activeTooltipTarget,e.clientX,e.clientY);});
  document.addEventListener("pointerout",e=>{const target=e.target.closest?.("[data-tooltip]");if(!target||!target.isConnected||target.contains(e.relatedTarget))return;cancelTooltipDelay(target);hideTooltip(target);});
  document.addEventListener("focusin",e=>{const target=e.target.closest?.("[data-tooltip]");if(target)scheduleTooltip(target,null,null,450);});
  document.addEventListener("focusout",e=>{const target=e.target.closest?.("[data-tooltip]");if(target){cancelTooltipDelay(target);hideTooltip(target);}});
  function configureTooltips(){const tips={"garden-upgrade":"Spend tsoureki to add another garden plot.","ascend-button":"Start a fresh run for the Igna Legends shown here. This resets current tsoureki, producers, ordinary upgrades, garden, and Xisia; achievements, all-time totals, Legends, and Igna Land upgrades remain.","number-format":"Switch between shortened amounts such as 1.2K and full numbers.","motion-toggle":"Reduce or restore the game's visual animations.","sound-toggle":"Turn the game's sound effects on or off.","sound-volume":"Adjust the volume of sound effects.","music-toggle":"Turn the optional background music on or off. Each time you switch it on, it starts a randomly chosen song.","music-volume":"Set background music volume. It starts low so it stays behind the game.","save-settings":"Save current progress and settings to this browser immediately.","reset-button":"Permanently erase this browser's local save and restart. Export a backup first if you want to keep it.","import-button":"Importing replaces your current local progress and settings. Only import a save file you trust; export a backup first if needed.","export-button":"Export downloads a file containing your game progress and settings. Keep it somewhere private.","special-event":"Click the golden tsoureki for a production boost and bonus loaves.","top-count":"Your current tsoureki balance. Spend it on producers and upgrades."};for(const [id,tip]of Object.entries(tips)){const el=$(id);if(el)el.dataset.tooltip=tip;}}

  function renderTop(){ $("count").textContent=fmt(state.money);$("top-count").textContent=fmt(state.money);$("per-second").textContent=fmtRate(cps());$("click-power").textContent=fmt(clickPower());$("building-count").textContent=fmt(buildings.reduce((n,b)=>n+owned(b.id),0));$("active-buffs").textContent=Date.now()<state.spellUntil?`${spells.find(s=>s.id===state.spellType)?.name||"Arcane buff"} · ${Math.ceil((state.spellUntil-Date.now())/1000)}s`:Date.now()<state.buffUntil?`Golden Tsoureki · ${Math.ceil((state.buffUntil-Date.now())/1000)}s`:"No active buffs"; }
  function renderBuildings(){const list=$("building-list");list.innerHTML=buildings.map(b=>{const amount=state.buyMode==="max"?buyMax(b):Number(state.buyMode);const actual=amount?price(b,amount):Infinity;return `<article class="building-row">${iconImg(b.image)}<div class="row-copy"><div class="building-title"><h3>${b.name}</h3><span class="building-owned">×${fmt(owned(b.id))}</span></div><p>${b.description} · ${fmtRate(b.cps)} per second each</p><div class="building-meta"><span class="building-rate">${fmtRate(b.cps)} / sec</span><div class="row-buy"><span>${amount?fmt(actual):"—"} tsoureki</span>${spriteButton(state.buyMode==="max"?`Buy ${amount||"max"}`:`Buy ${amount}`,`data-buy="${b.id}" ${amount&&state.money>=actual?"":"disabled"}`)}</div></div></div></article>`;}).join("");}
  function buyMax(b){let n=0,total=0,own=owned(b.id);while(n<10000){const next=b.base*Math.pow(1.18,own+n);if(total+next>state.money)break;total+=next;n++;}return n;}
  function upgradeAvailable(u){if(has(u.id))return false;if(u.req.building&&owned(u.req.building)<u.req.amount)return false;if(u.req.clicks&&state.clicks<u.req.clicks)return false;if(u.req.total&&state.totalBaked<u.req.total)return false;return true;}
  function renderUpgradeOrbit(){
    const orbit=$("upgrade-orbit");
    const stage=$("clicker-stage");
    const purchased=[
      ...[...new Set(state.bought)].map(id=>upgrades.find(u=>u.id===id)).filter(Boolean),
      ...[...new Set(state.legendBought||[])].map(id=>legendUpgrades.find(u=>u.id===id)).filter(Boolean).map(u=>({...u,image:"assets/wiki/ignas-sword.png"}))
    ];
    const signature=purchased.map(u=>u.id).join("|");
    const perRing=10;
    const ringCount=Math.ceil(purchased.length/perRing);
    stage.dataset.orbitRings=String(ringCount);
    const loafSize=Math.max(24,76-ringCount*8);
    $("clicker").style.width=`${loafSize}%`;
    $("clicker").style.height=`${loafSize}%`;
    orbit.hidden=page!=="bakery"||purchased.length===0;
    orbit.setAttribute("aria-label",`${purchased.length} purchased upgrade${purchased.length===1?"":"s"} orbiting the tsoureki`);
    if(orbit.dataset.signature===signature)return;
    orbit.dataset.signature=signature;
    let tracks=[...orbit.children];
    while(tracks.length<ringCount){const track=document.createElement("div");track.className="upgrade-orbit-track";orbit.append(track);tracks.push(track);}
    while(tracks.length>ringCount){tracks.pop().remove();}
    tracks.forEach((track,ring)=>{
      const items=purchased.slice(ring*perRing,(ring+1)*perRing);
      const radius=ringCount===1?43:18+(ring/(ringCount-1))*27;
      const itemSize=Math.max(16,36-Math.max(0,ringCount-3)*4);
      const duration=32+ring*4;
      track.style.setProperty("--orbit-radius",`${radius}%`);
      track.style.setProperty("--orbit-duration",`${duration}s`);
      track.style.setProperty("--orbit-direction",ring%2?"reverse":"normal");
      track.innerHTML=items.map((u,i)=>{
        const angle=(360/items.length)*i-90;
        const radians=angle*Math.PI/180;
        const x=Math.cos(radians)*radius,y=Math.sin(radians)*radius;
        const tip=`${u.name}. Purchased upgrade: ${u.description}`;
        return `<span class="upgrade-orbit-item" role="img" tabindex="0" data-tooltip="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" style="--orbit-x:${x.toFixed(3)}%;--orbit-y:${y.toFixed(3)}%;--orbit-item-size:${itemSize}px"><img src="${escapeAttr(u.image)}" alt="" draggable="false"></span>`;
      }).join("");
    });
  }
  function renderUpgrades(){const arr=upgrades.filter(u=>(filter==="all"||u.type===filter)&&upgradeAvailable(u));$("upgrade-summary").textContent=`${state.bought.length} purchased · ${arr.length} available`;$("upgrade-list").innerHTML=arr.length?arr.map(u=>`<article class="upgrade-row">${iconImg(u.image)}<div class="row-copy"><h3>${u.name}</h3><p>${u.description}</p></div><div class="row-buy"><span>${fmt(u.cost)} tsoureki</span>${spriteButton("Buy upgrade",`data-upgrade="${u.id}" ${state.money>=u.cost?"":"disabled"}`)}</div></article>`).join(""):`<p class="empty-state">No available upgrades in this section yet. Keep baking.</p>`;}
  function renderQuickBuy(){const list=$("quick-buy"),scroll=list.scrollTop;list.innerHTML=buildings.map(b=>{const amount=state.buyMode==="max"?buyMax(b):Number(state.buyMode);const total=amount?price(b,amount):Infinity;const tip=`${b.name}: ${b.description} Makes ${fmtRate(b.cps)} tsoureki per second each. You own ${fmt(owned(b.id))}.`;return `<article class="store-item" data-tooltip="${escapeAttr(tip)}">${iconImg(b.image)}<span class="store-item-copy">${b.name}<small>Owned ${fmt(owned(b.id))} · ${fmtRate(b.cps)} / sec</small></span>${spriteButton(amount?fmt(total):"—",`data-buy="${b.id}" ${amount&&state.money>=total?"":"disabled"}`,`Buy ${amount||"none"} ${b.name} for ${amount?fmt(total):"unavailable"} tsoureki. Each makes ${fmtRate(b.cps)} tsoureki per second.`)}</article>`;}).join("");list.scrollTop=scroll;}
  function renderGarden(){const unlocked=owned("oven")>=10||state.garden.unlocked;state.garden.unlocked=unlocked;$("garden-level").textContent=state.garden.level;$("garden-harvests").textContent=state.garden.harvests;$("garden-status").textContent=unlocked?"Choose a seed for an empty plot. Harvest when it is ready.":"Unlock the garden by owning 10 Tsoureki Ovens.";$("garden-upgrade").disabled=!unlocked||state.money<50000*Math.pow(4,state.garden.level);$("garden-upgrade").textContent=`Add a garden plot · ${fmt(50000*Math.pow(4,state.garden.level))}`;$("garden-plots").innerHTML=state.garden.plots.map((plot,i)=>{if(plot){const crop=crops.find(c=>c.id===plot.id)||crops[0],ready=Date.now()>=plot.ready;return `<article class="garden-plot" data-crop="${crop.id}" data-ready="${ready}">${iconImg(crop.image)}<h3>${crop.name}</h3><p>${ready?"Ready to harvest":`Growing · ${Math.ceil((plot.ready-Date.now())/1000)}s`}</p>${spriteButton(ready?"Harvest":"Growing",`data-harvest="${i}" ${ready?"":"disabled"}`)}</article>`;}return `<article class="garden-plot"><h3>Empty plot ${i+1}</h3><p>Plant a crop to grow a production bonus.</p><div class="seed-list">${crops.map(c=>spriteButton(`${iconImg(c.image)} ${c.name} · ${fmt(c.cost)}`,`data-plant="${i}" data-crop="${c.id}" ${unlocked&&state.money>=c.cost?"":"disabled"}`)).join("")}</div></article>`;}).join("");}
  function marketHoursAtStep(step){return step<=24?step:(step-23)*24;}
  function marketStepAtHours(hours){return hours<=24?hours:23+hours/24;}
  function marketRangeLabel(hours=marketHoursAtStep(marketZoomStep)){return hours%24===0?`${hours/24} ${hours===24?"day":"days"}`:`${hours} ${hours===1?"hour":"hours"}`;}
  function marketChart(id){
    const history=state.marketHistory[id]||[],now=Date.now(),hours=marketHoursAtStep(marketZoomStep),points=history.filter(p=>p[0]>=now-hours*3600000);
    if(points.length<2)return `<p class="chart-empty">Price history is recording. Check back after the next market update.</p>`;
    const values=points.map(p=>p[1]),lo=Math.min(...values),hi=Math.max(...values),span=Math.max(1,hi-lo);
    const plot=points.map((p,i)=>({x:20+i*600/(points.length-1),y:150-(p[1]-lo)/span*125}));
    const coords=plot.map(p=>`${p.x},${p.y}`).join(" ");
    let smoothPath=`M${plot[0].x},${plot[0].y}`;
    for(let i=1;i<plot.length-1;i++){const p=plot[i],next=plot[i+1];smoothPath+=` Q${p.x},${p.y} ${(p.x+next.x)/2},${(p.y+next.y)/2}`;}
    const last=plot[plot.length-1];smoothPath+=` L${last.x},${last.y}`;
    const selected=marketChartSelections.get(id),selectedIndex=selected?points.reduce((best,p,i)=>Math.abs(p[0]-selected.time)<Math.abs(points[best][0]-selected.time)?i:best,0):-1,selectedPoint=selectedIndex<0?null:points[selectedIndex],selectedX=selectedIndex<0?0:plot[selectedIndex].x,selectedY=selectedIndex<0?0:plot[selectedIndex].y;
    return `<svg class="market-chart" viewBox="0 0 640 180" role="img" aria-label="${escapeAttr(marketGoods.find(g=>g.id===id).name)} price history. Tap the chart to inspect a price"><path d="M20 25H620M20 87H620M20 150H620" class="chart-grid"/><polyline points="${coords}" class="chart-line chart-line-raw"/><path d="${smoothPath}" class="chart-line chart-line-smooth"/>${selectedPoint?`<line x1="${selectedX}" y1="25" x2="${selectedX}" y2="150" class="chart-selection-line"/><circle cx="${selectedX}" cy="${selectedY}" r="5" class="chart-selection-dot"/>`:""}<rect x="20" y="25" width="600" height="125" class="chart-hit-area" data-market-chart-pick="${id}" aria-label="Select a price and time"/><text x="22" y="16">${fmt(hi)} Xisia</text><text x="22" y="174">${fmt(lo)} Xisia</text><text x="500" y="174">Last ${marketRangeLabel(hours)}</text></svg>${selectedPoint?`<p class="chart-selection" aria-live="polite">${fmt(selectedPoint[1])} Xisia · ${new Date(selectedPoint[0]).toLocaleString()}</p>`:`<p class="chart-selection-hint">Tap anywhere on the chart to see its price and time.</p>`}`;
  }
  let marketZoomStep=30,marketChartItems=new Set(),marketChartSelections=new Map();
  function renderMarket(){const el=$("market-list");$("market-wallet").textContent=fmt(state.xisia);$("market-timer").textContent=Math.ceil(state.marketTick);const chartControls=marketChartItems.size?`<div class="chart-controls"><label for="market-zoom">History range: <output id="market-zoom-value">${marketRangeLabel()}</output></label><input id="market-zoom" type="range" min="1" max="30" step="1" value="${marketZoomStep}" aria-label="Market history range from one hour to one week"></div>`:"";el.innerHTML=chartControls+marketGoods.map(g=>{let p=state.marketPrices[g.id]||g.base,qty=state.holdings[g.id]||0,low=Math.max(1,Math.round(g.base*.65)),high=Math.max(1,Math.round(g.base*2.05)),open=marketChartItems.has(g.id);return `<article class="market-card"><div class="market-row">${iconImg(g.image)}<div class="row-copy"><h3>${g.name}</h3><p>Price <strong>${fmt(p)}</strong> Xisia · Owned ${qty}<br><span class="price-range">Possible range: ${fmt(low)}–${fmt(high)} Xisia</span></p></div><div class="row-buy">${spriteButton("Buy 1",`data-market-buy="${g.id}" ${state.xisia>=p?"":"disabled"}`)} ${spriteButton("Sell 1",`data-market-sell="${g.id}" ${qty?"":"disabled"}`)}${spriteButton(open?"Hide chart":"Price history",`data-market-chart="${g.id}" aria-expanded="${open}"`)}</div></div>${open?`<div class="market-history"><div class="market-chart-wrap" data-market-chart-view="${g.id}">${marketChart(g.id)}</div></div>`:""}</article>`;}).join("")+`<article class="market-row">${iconImg("assets/wiki/Bucketmilk.png")}<div class="row-copy"><h3>Exchange currency</h3><p>Trade 100,000 tsoureki for 1 Xisia token.</p></div><div class="row-buy">${spriteButton("Exchange",`data-exchange="1" ${state.money>=XISIA_EXCHANGE_COST?"":"disabled"}`)}</div></article>`;}
  async function exportSaveFile(){const contents=JSON.stringify(state,null,2),filename="igna-tsoureki-save.json",cap=window.Capacitor;if(cap?.isNativePlatform?.()&&cap.isPluginAvailable?.("SaveFile")){const result=await cap.Plugins.SaveFile.saveFile({filename,contents});notice(result.cancelled?"Save export cancelled.":"Save file created in your chosen location.");return;}if(navigator.share&&navigator.canShare){const file=new File([contents],filename,{type:"application/json"});if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Igna Tsoureki Clicker save"});notice("Save shared successfully.");return;}}const blob=new Blob([contents],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notice("Save exported. Check your browser downloads.");}
  function renderCasino(){const c=state.casino||{plays:0,wagered:0,paidOut:0,biggestWin:0,lastResult:""};$("casino-wallet").textContent=fmt(state.money);$("casino-plays").textContent=fmt(c.plays);const net=c.paidOut-c.wagered;$("casino-net").textContent=`${net>0?"+":net<0?"−":""}${fmt(Math.abs(net))}`;$("casino-result").textContent=c.lastResult||"Choose a table and place a tsoureki wager.";const bet=$("casino-bet"),max=Math.floor(state.money);bet.max=String(max);if(!bet.value||Number(bet.value)>max)bet.value=String(Math.min(max,100));document.querySelectorAll("[data-casino-play]").forEach(button=>button.disabled=max<10);}
  function playCasino(kind,choice){const requested=Math.floor(Number($("casino-bet").value));if(!Number.isFinite(requested)||requested<10){state.casino.lastResult="Enter a wager of at least 10 tsoureki.";renderCasino();return;}const bet=Math.min(requested,Math.floor(state.money));if(bet<10){state.casino.lastResult="You need at least 10 tsoureki to wager.";renderCasino();return;}const lucky=state.legendBought.includes("legacy_lucky"),payoutUpgrade=state.legendBought.includes("legacy_payline"),c=state.casino;c.plays++;c.wagered+=bet;state.money-=bet;let returned=0,detail="";if(kind==="coin"){const result=Math.random()<(lucky ? .495 : .48)?"heads":"tails";const won=result===choice;if(won)returned=Math.floor(bet*1.95);detail=`Coin toss: ${result}. ${won?`You collect ${fmt(returned)} tsoureki.`:`The house keeps the wager.`}`;}else if(kind==="dice"){const roll=1+Math.floor(Math.random()*100),won=choice==="high"?roll>(lucky?50:53):roll<=(lucky?50:47);if(won)returned=Math.floor(bet*1.95);detail=`Dice roll: ${roll}. ${won?`You collect ${fmt(returned)} tsoureki.`:`The house keeps the wager.`}`;}else{const symbols=["🥐","🍞","🥛","⭐","🍒"],roll=Array.from({length:3},()=>symbols[Math.floor(Math.random()*symbols.length)]),triple=roll[0]===roll[1]&&roll[1]===roll[2],pair=roll[0]===roll[1]||roll[0]===roll[2]||roll[1]===roll[2];if(triple)returned=Math.floor(bet*(payoutUpgrade?7.5:7));else if(pair)returned=Math.floor(bet*(payoutUpgrade?1.4:1.3));detail=`Slots: ${roll.join(" · ")}. ${returned?`You collect ${fmt(returned)} tsoureki.`:"No match; the house keeps the wager."}`;}if(!returned&&state.legendBought.includes("legacy_safety"))returned=Math.floor(bet*.02);state.money+=returned;c.paidOut+=returned;c.biggestWin=Math.max(c.biggestWin,returned);c.lastResult=detail;checkAchievements();playSound(returned>bet?"purchase":"menu");renderTop();renderCasino();save();}
  function canForge(recipe){return !state.craftedRelics.includes(recipe.id)&&state.money>=recipe.money&&Object.entries(recipe.requires).every(([id,count])=>(state.holdings[id]||0)>=count);}
  function renderWorkshop(){
    $("workshop-money").textContent=fmt(state.money);$("workshop-xisia").textContent=fmt(state.xisia);$("workshop-count").textContent=`${state.craftedRelics.length} / ${workshopRecipes.length}`;
    const materials=[...new Set(workshopRecipes.flatMap(r=>Object.keys(r.requires)))];
    $("component-list").innerHTML=materials.map(id=>{const good=marketGoods.find(g=>g.id===id);return `<div class="component-card">${iconImg(good.image)}<span>${good.name}</span><strong>×${state.holdings[id]||0}</strong></div>`;}).join("");
    $("recipe-list").innerHTML=workshopRecipes.map(r=>{const crafted=state.craftedRelics.includes(r.id),requirements=Object.entries(r.requires).map(([id,n])=>`${marketGoods.find(g=>g.id===id).name} ×${n}`).join(" + ");return `<article class="recipe-card ${crafted?"crafted":""}">${iconImg(r.image)}<div class="row-copy"><h3>${r.name}${crafted?" ✓":""}</h3><p>${r.description}</p><small>Needs ${requirements} + ${fmt(r.money)} tsoureki</small><small class="recipe-effect">${r.effect}</small></div><div class="row-buy">${spriteButton(crafted?"Forged":"Forge relic",`data-forge="${r.id}" ${canForge(r)?"":"disabled"}`)}</div></article>`;}).join("");
    const relics=workshopRecipes.filter(r=>state.craftedRelics.includes(r.id));$("relic-list").innerHTML=relics.length?relics.map(r=>`<div class="relic-card">${iconImg(r.image)}<div><strong>${r.name}</strong><small>${r.effect} · permanent</small></div></div>`).join(""):`<p class="empty-state">No relics yet. Trade for components in the Market and forge your first blueprint.</p>`;
  }
  function forgeRelic(id){const recipe=workshopRecipes.find(r=>r.id===id);if(!recipe||!canForge(recipe))return;state.money-=recipe.money;for(const [material,count]of Object.entries(recipe.requires))state.holdings[material]-=count;state.craftedRelics.push(id);state.workshopCrafts=(state.workshopCrafts||0)+1;notice(`${recipe.name} forged. Its bonus is permanent, even after ascension.`);playSound("purchase");checkAchievements();render();save();}
  function renderSpells(){$("spell-energy").textContent=fmt(state.xisia);$("spell-list").innerHTML=spells.map(s=>`<article class="spell-row">${iconImg(s.image)}<div class="row-copy"><h3>${s.name}</h3><p>${s.description}</p></div><div class="row-buy"><span>${s.cost} Xisia</span>${spriteButton("Cast spell",`data-spell="${s.id}" ${state.xisia>=s.cost?"":"disabled"}`)}</div></article>`).join("");}
  function renderAchievements(){const got=state.achievements.length;$("achievement-summary").textContent=`${got} / ${achievements.length} unlocked`;$('achievement-list').innerHTML=achievements.map(a=>{const progress=a.progress(state),done=state.achievements.includes(a.id);return `<article class="achievement-row ${done?"earned":"locked"}">${iconImg(a.image)}<div class="row-copy"><h3>${a.name}${done?" ✓":""}</h3><p>${a.description}${done?"":` · ${fmt(progress)} / ${fmt(a.target)}`}</p></div></article>`;}).join("");}
  function applyCustomizations(){const c=state.customizations||customizationDefaults;document.body.dataset.gameTheme=c.theme;document.body.dataset.loafSkin=c.loaf;document.body.dataset.clickAura=c.aura;document.body.dataset.uiFrame=c.frame;}
  let customizationFilter="all";
  function renderCustomizationShop(){
    const c=state.customizations,equipped=["theme","loaf","aura","frame"].map(slot=>customizationItems.find(item=>item.id===c[slot])).filter(Boolean);
    $("customization-wallet").textContent=fmt(state.money);$("customization-owned").textContent=`${c.owned.length} / ${customizationItems.length}`;$("customization-spent").textContent=fmt(c.spent||0);
    const theme=customizationItems.find(item=>item.id===c.theme),loaf=customizationItems.find(item=>item.id===c.loaf);
    $("customization-showcase-title").textContent=`${theme?.name||"Classic"} · ${loaf?.name||"Plain Loaf"}`;
    $("customization-showcase-description").textContent=equipped.map(item=>item.name).join(" · ");$("customization-showcase-count").textContent=`${c.applies||0} style changes`;
    $("customization-showcase-image").src=loaf?.image||icon;$("customization-showcase-image").alt=loaf?.name||"Plain tsoureki";
    document.querySelectorAll("[data-custom-filter]").forEach(button=>button.classList.toggle("active",button.dataset.customFilter===customizationFilter));
    const visible=customizationItems.filter(item=>customizationFilter==="all"||item.category===customizationFilter);
    $("customization-list").innerHTML=visible.map(item=>{const owned=c.owned.includes(item.id),active=c[item.slot]===item.id,action=active?spriteButton("Equipped","disabled aria-pressed=\"true\""):owned?spriteButton("Equip",`data-custom-equip="${item.id}" aria-pressed="false"`):spriteButton(`Buy · ${fmt(item.cost)}`,`data-custom-buy="${item.id}" ${state.money>=item.cost?"":"disabled"}`);return `<article class="cosmetic-card ${active?"equipped":""}"><div class="cosmetic-preview" data-preview-type="${item.category}" data-preview-id="${item.id}">${iconImg(item.image)}<span>${item.category==="theme"?"WORLD PALETTE":item.category==="loaf"?"LOAF SKIN":item.category==="aura"?"CLICK EFFECT":"INTERFACE FRAME"}</span></div><div class="cosmetic-copy"><h3>${item.name}${active?" ✓":""}</h3><p>${item.description}</p><small>${owned?active?"Currently equipped":"Owned · equip for free":`One-time purchase · ${fmt(item.cost)} tsoureki`}</small></div><div class="cosmetic-action">${action}</div></article>`;}).join("");
  }
  function renderAscension(){
    const factor=state.legendBought.includes("legacy_ascend")?1.25:1;
    const gain=Math.floor(Math.sqrt(Math.max(0,state.runBaked/1e9))*factor);
    const nextBase=Math.pow((gain+1)/factor,2)*1e9;
    const previousBase=Math.pow(gain/factor,2)*1e9;
    const progress=Math.max(0,Math.min(100,(state.runBaked-previousBase)/Math.max(1,nextBase-previousBase)*100));
    $("legend-count").textContent=fmt(state.legends);
    $("legend-earned-count").textContent=fmt(state.legendTotalEarned||0);
    $("legend-gain").textContent=fmt(gain);
    $("ascension-run-baked").textContent=fmt(state.runBaked);
    $("ascension-next").textContent=`Next Legend at ${fmt(nextBase)} tsoureki baked this run · ${progress.toFixed(1)}% there`;
    $("ascension-meter-fill").style.width=`${progress}%`;
    $("ascend-button").disabled=gain<1;
    $("ascend-button").textContent=gain?`Ascend to Igna Land · +${fmt(gain)} Legends`:`Ascend · need ${fmt(1e9/(factor*factor))} baked this run`;
    $("ascension-meter").setAttribute("aria-valuenow",progress.toFixed(1));
    const map=$("legend-upgrades"),signature=`${state.legendTotalEarned}|${state.legends}|${state.legendBought.join("|")}`;
    if(map.dataset.signature===signature)return;
    map.dataset.signature=signature;
    const groups=[...new Set(legendUpgrades.map(u=>u.tier))];
    map.innerHTML=groups.map(tier=>`<section class="legend-tier"><h3>${tier}</h3><div class="legend-map">${legendUpgrades.filter(u=>u.tier===tier).map(u=>{const bought=state.legendBought.includes(u.id),unlocked=(state.legendTotalEarned||0)>=u.unlock;const status=bought?"Owned":unlocked?`Cost · ${u.cost} Legends`:`Unlock at ${u.unlock} lifetime Legends`;return `<article class="legend-node ${bought?"purchased":""} ${unlocked?"":"locked"}">${iconImg(u.image,"legend-icon")}<div class="row-copy"><p class="legend-tier-label">${escapeAttr(u.tier)}</p><h4>${u.name}</h4><p>${u.description}</p><small>${status}</small></div>${spriteButton(bought?"Owned":unlocked?"Unlock":"Locked",`data-legend="${u.id}" ${bought||!unlocked||state.legends<u.cost?"disabled":""}`,`${u.name}. ${u.description} ${status}.`)}</article>`;}).join("")}</div></section>`).join("");
  }
  function renderStats(){const rows=[["Tsoureki this run",fmt(state.runBaked)],["All-time tsoureki",fmt(state.totalBaked)],["Current production",fmtRate(cps())+" / sec"],["Click power",fmt(clickPower())],["Total clicks",fmt(state.clicks)],["Buildings",fmt(buildings.reduce((n,b)=>n+owned(b.id),0))],["Upgrades this run",state.bought.length],["Upgrades across all runs",fmt(state.upgradesBoughtTotal||0)],["Achievements",`${state.achievements.length} / ${achievements.length}`],["Garden harvests this run",state.garden.harvests],["Casino games",fmt(state.casino.plays)],["Casino net tsoureki",fmtSigned(state.casino.paidOut-state.casino.wagered)],["Ascensions",fmt(state.ascensions||0)],["Igna Legends available",fmt(state.legends)],["Igna Legends earned total",fmt(state.legendTotalEarned||0)],["Xisia",fmt(state.xisia)],["Local save",new Date(state.lastSaved).toLocaleString()]];$("stats-list").innerHTML=rows.map(([k,v])=>`<div class="stat-row"><span>${k}</span><strong>${v}</strong></div>`).join("");}
  function renderOptions(){$("number-format").textContent=state.compact?"Compact numbers":"Full numbers";$("motion-toggle").textContent=state.reducedMotion?"On":"Off";$("sound-toggle").textContent=state.soundOn?"On":"Off";$("sound-volume").value=Math.round(state.soundVolume*100);$("music-toggle").textContent=state.musicOn?"On":"Off";$("music-volume").value=Math.round(state.musicVolume*100);}
  function render(){document.body.classList.toggle("reduced-motion",state.reducedMotion);applyCustomizations();renderTop();renderUpgradeOrbit();const renderers={bakery:()=>renderQuickBuy(),buildings:renderBuildings,upgrades:renderUpgrades,garden:renderGarden,market:renderMarket,workshop:renderWorkshop,stylelab:renderCustomizationShop,casino:renderCasino,spellbook:renderSpells,achievements:renderAchievements,ascension:renderAscension,stats:renderStats,options:renderOptions};(renderers[page]||renderers.bakery)();enrichTooltips();reconcileTooltipAfterRender();}

  function earned(amount){state.money+=amount;state.totalBaked+=amount;state.runBaked+=amount;}
  function checkAchievements(){const unlocked=[];for(const a of achievements){if(state.achievements.includes(a.id))continue;if(a.progress(state)>=a.target){state.achievements.push(a.id);unlocked.push(a);}}if(unlocked.length){const names=unlocked.slice(0,3).map(a=>a.name).join(", ");notice(unlocked.length===1?`Achievement unlocked: ${names}`:`${unlocked.length} achievements unlocked: ${names}${unlocked.length>3?", and more":""}`);playSound("achievement");}}
  function animateClicker(kind="click"){const btn=$("clicker"),className=kind==="purchase"?"purchase-pulse":"is-pressed";btn.classList.remove("is-pressed","purchase-pulse");void btn.offsetWidth;btn.classList.add(className);clearTimeout(btn.animationTimer);btn.animationTimer=setTimeout(()=>btn.classList.remove(className),kind==="purchase"?780:190);}
  function click(event){const gain=clickPower();earned(gain);state.clicks++;playSound("click");animateClicker();if(!state.reducedMotion)particle(event.clientX,event.clientY);checkAchievements();renderTop();renderUpgradeOrbit();save();}
  function particle(x,y){const stage=$("clicker-stage"),box=stage.getBoundingClientRect();for(let i=0;i<5;i++){const p=document.createElement("img");p.src=icon;p.className="crumb-particle";p.style.left=(x-box.left)+"px";p.style.top=(y-box.top)+"px";p.style.setProperty("--dx",`${(Math.random()-.5)*120}px`);p.style.setProperty("--dy",`${-35-Math.random()*90}px`);stage.appendChild(p);setTimeout(()=>p.remove(),850);}}
  function purchaseFeedback(){playSound("purchase");if(!state.reducedMotion)animateClicker("purchase");}
  function buyBuilding(id){const b=buildings.find(x=>x.id===id);if(!b)return;let n=state.buyMode==="max"?buyMax(b):Number(state.buyMode);if(!n||price(b,n)>state.money){notice("Not enough tsoureki.");return;}let cost=price(b,n);state.money-=cost;state.buildings[id]=owned(id)+n;purchaseFeedback();checkAchievements();render();save();}
  function buyUpgrade(id){let u=upgrades.find(x=>x.id===id);if(!u||!upgradeAvailable(u)||state.money<u.cost)return;state.money-=u.cost;state.bought.push(id);state.upgradesBoughtTotal=(state.upgradesBoughtTotal||0)+1;purchaseFeedback();checkAchievements();render();save();}
  function buyCustomization(id){const item=customizationItems.find(x=>x.id===id),c=state.customizations;if(!item||c.owned.includes(id)||state.money<item.cost)return;state.money-=item.cost;c.owned.push(id);c.spent=(c.spent||0)+item.cost;purchaseFeedback();checkAchievements();notice(`${item.name} added to your permanent style collection.`);render();save();}
  function equipCustomization(id){const item=customizationItems.find(x=>x.id===id),c=state.customizations;if(!item||!c.owned.includes(id)||c[item.slot]===id)return;c[item.slot]=id;c.applies=(c.applies||0)+1;applyCustomizations();purchaseFeedback();checkAchievements();notice(`${item.name} equipped.`);render();save();}
  function ascensionGain(){return Math.floor(Math.sqrt(Math.max(0,state.runBaked/1e9))*(state.legendBought.includes("legacy_ascend")?1.25:1));}
  function ascend(){const gain=ascensionGain();if(gain<1)return;if(!confirm(`Ascend and start a new run? You will gain ${gain} Igna Legends. This resets your current tsoureki, producers, ordinary upgrades, garden, and Xisia. Achievements and Igna Land upgrades stay.`))return;const preserved={totalBaked:state.totalBaked,clicks:state.clicks,achievements:state.achievements,legends:state.legends+gain,legendTotalEarned:(state.legendTotalEarned||0)+gain,legendBought:state.legendBought,ascensions:(state.ascensions||0)+1,marketTrades:state.marketTrades||0,spellsCast:state.spellsCast||0,casino:{...state.casino},lifetimeHarvests:state.lifetimeHarvests||0,upgradesBoughtTotal:state.upgradesBoughtTotal||state.bought.length,craftedRelics:state.craftedRelics||[],workshopCrafts:state.workshopCrafts||0,redeemedCodes:state.redeemedCodes||[],customizations:{...state.customizations,owned:[...state.customizations.owned]},soundOn:state.soundOn,soundVolume:state.soundVolume,musicAsked:state.musicAsked,musicOn:state.musicOn,musicVolume:state.musicVolume,compact:state.compact,reducedMotion:state.reducedMotion,buyMode:state.buyMode};state=fresh();Object.assign(state,preserved);if(state.legendBought.includes("legacy_start"))state.money=1000;if(state.legendBought.includes("legacy_oven"))state.buildings.oven=1;if(state.legendBought.includes("legacy_xisia"))state.xisia=5;if(state.legendBought.includes("legacy_garden")){state.garden.level=1;state.garden.unlocked=true;state.garden.plots.push(null);}if(state.legendBought.includes("legacy_slot"))state.garden.plots.push(null);checkAchievements();page="ascension";switchPage(page);notice(`You ascended and entered Igna Land with ${gain} new Legends. Your fresh run is ready; return to the Bakery when you're done here.`);save();}
  function plant(plot,id){let crop=crops.find(c=>c.id===id);if(!crop||state.money<crop.cost)return;state.money-=crop.cost;state.garden.plots[plot]={id,ready:Date.now()+crop.time*1000};purchaseFeedback();render();save();}
  function harvest(plot){let seed=state.garden.plots[plot];if(!seed||Date.now()<seed.ready)return;let crop=crops.find(c=>c.id===seed.id);state.garden.plots[plot]=null;state.garden.harvests++;state.lifetimeHarvests=(state.lifetimeHarvests||0)+1;earned(Math.max(100,cps()*30));state.garden.bonus=Math.min(state.legendBought.includes("legacy_harvest")?1.875:1.5,(state.garden.bonus||0)+crop.bonus);state.xisia+=1;playSound("purchase");checkAchievements();notice(`${crop.name} harvested · +1 Xisia`);render();save();}
  function marketTrade(gid,side){let g=marketGoods.find(x=>x.id===gid),p=state.marketPrices[gid]||g.base;state.holdings[gid]||=0;if(side==="buy"&&state.xisia>=p){state.xisia-=p;state.holdings[gid]++;}else if(side==="sell"&&state.holdings[gid]>0){state.holdings[gid]--;state.xisia+=p;}else return;playSound("purchase");state.marketTrades=(state.marketTrades||0)+1;checkAchievements();render();save();}
  const secretCodes={
    TSOUREKI:()=>earned(500), KOURTESIDOU:()=>state.money=Math.floor(state.money*.95), PAVLIDIS:()=>state.xisia+=1,
    LERNEAIGNA:()=>earned(100000), IGNACOW:()=>state.xisia+=2, XISIABUCKET:()=>state.xisia+=5,
    IGNAMOUSIA:()=>state.garden.bonus=Math.min(1.5,(state.garden.bonus||0)+.05), IGNAFUNK:()=>earned(cps()*30),
    NYCHTIAS:()=>{state.musicAsked=true;state.musicOn=!state.musicOn;if(state.musicOn)startMusic(true);else stopMusic();}, IGNACRAFT:()=>earned(1000), IGNASWORD:()=>state.buildings.cursor=(state.buildings.cursor||0)+1,
    IGNASTRIDENT:()=>earned(cps()*120), FAKENETHERITE:()=>earned(50000), FERMOUAR:()=>state.money=Math.max(0,state.money-50),
    WITHEREDXISIA:()=>state.xisia=Math.max(0,state.xisia-2), IGNASEGG:()=>earned(eggReward()), PARTOFMOUSIA:()=>state.garden.bonus=Math.min(1.5,(state.garden.bonus||0)+.01),
    KASTRO:()=>state.xisia+=3, RANDOMSUMMER:()=>earned(50+Math.floor(Math.random()*951)), BEARDCOW:()=>state.xisia+=4
  };
  function eggReward(){return Math.max(1,Math.round(cps()*10));}
  function redeemSecretCode(){const input=$("secret-code"),code=input.value.trim().toUpperCase(),result=$("code-result");if(!code){result.textContent="Type a code first.";return;}if(!Object.prototype.hasOwnProperty.call(secretCodes,code)){result.textContent="That code isn't recognized. The full list is in the guide.";return;}secretCodes[code]();input.value="";result.textContent=`${code} activated again! Codes can be used as often as you like.`;playSound("purchase");checkAchievements();render();save();}
  function cast(id){let s=spells.find(x=>x.id===id);if(!s||state.xisia<s.cost)return;const now=Date.now();state.xisia-=s.cost;if(id==="bounty")earned(cps()*180);else if(id==="meteor")earned(cps()*300);else if(id==="eggspell")earned(cps()*480);else if(id==="funk"){earned(cps()*240);state.spellType=id;state.spellUntil=now+45000;}else if(id==="fortune"){earned(cps()*60);state.spellType=id;state.spellUntil=now+15000;}else if(id==="harvest"){for(const plot of state.garden.plots)if(plot)plot.ready=now;}else{const seconds={rush:25,hand:20,glaze:35,mousia:60,xisia:15,beard:25,kastro:120}[id]||25;state.spellType=id;state.spellUntil=now+seconds*1000;}playSound("purchase");state.spellsCast=(state.spellsCast||0)+1;checkAchievements();render();save();}
  function switchPage(id){if(!menuNames[id])return;cancelTooltipDelay();hideTooltip();page=id;state.activePage=id;document.querySelectorAll(".page").forEach(el=>{const active=el.dataset.view===id;el.hidden=!active;el.classList.toggle("active",active);});document.querySelectorAll(".page-tabs a").forEach(el=>{const active=el.dataset.page===id;el.setAttribute("aria-selected",String(active));if(active)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");});render();save();}
  function checkSpecial(){if(Date.now()>=state.eventAt){const el=$("special-event");el.hidden=false;state.eventAt=Date.now()+35000+Math.random()*55000;setTimeout(()=>{el.hidden=true;},12000);}}
  function collectSpecial(){if($("special-event").hidden)return;$("special-event").hidden=true;state.buffUntil=Date.now()+45000;earned(Math.max(13,cps()*13));notice("Golden Tsoureki! Production doubled for 45 seconds.");render();save();}
  function tick(){const now=Date.now();if(!state._tick)state._tick=now;let dt=Math.min(2,(now-state._tick)/1000);state._tick=now;let gain=cps()*dt;if(gain>0)earned(gain);let marketChanged=false;state.marketTick-=dt;if(state.marketTick<=0){marketChanged=true;state.marketTick=60;for(const g of marketGoods){state.marketPrices[g.id]=marketPriceAt(g,now);const h=state.marketHistory[g.id]||(state.marketHistory[g.id]=[]);h.push([now,state.marketPrices[g.id]]);while(h.length&&h[0][0]<now-604800000)h.shift();}}checkSpecial();checkAchievements();renderTop();if(page==="bakery")renderQuickBuy();else if(page==="market"){$("market-timer").textContent=Math.ceil(state.marketTick);if(marketChanged)renderMarket();}else if(page==="casino")renderCasino();else if(page==="garden")renderGarden();else if(page==="buildings")renderBuildings();else if(page==="upgrades")renderUpgrades();else if(page==="spellbook")renderSpells();else if(page==="achievements")renderAchievements();else if(page==="ascension")renderAscension();else if(page==="stats")renderStats();reconcileTooltipAfterRender();if(now-(state._autosave||0)>15000){state._autosave=now;save();}}

  document.addEventListener("input",e=>{if(e.target.id!=="market-zoom")return;marketZoomStep=Number(e.target.value);$("market-zoom-value").textContent=marketRangeLabel();document.querySelectorAll("[data-market-chart-view]").forEach(view=>{view.innerHTML=marketChart(view.dataset.marketChartView);});});
  document.addEventListener("click",e=>{
    const pageLink=e.target.closest("[data-page]");if(pageLink){e.preventDefault();switchPage(pageLink.dataset.page);return;}
    const chart=e.target.closest("[data-market-chart-pick]");if(chart){const id=chart.dataset.marketChartPick,svg=chart.ownerSVGElement,point=svg.createSVGPoint();point.x=e.clientX;point.y=e.clientY;const svgX=point.matrixTransform(svg.getScreenCTM().inverse()).x,fraction=Math.max(0,Math.min(1,(svgX-20)/600)),hours=marketHoursAtStep(marketZoomStep),history=(state.marketHistory[id]||[]).filter(item=>item[0]>=Date.now()-hours*3600000);if(history.length){const index=Math.round(fraction*(history.length-1));marketChartSelections.set(id,{time:history[index][0]});const view=chart.closest("[data-market-chart-view]");if(view)view.innerHTML=marketChart(id);}return;}
    const target=e.target.closest("button");if(!target)return;
    if(target.dataset.casinoPlay){playCasino(target.dataset.casinoPlay,target.dataset.casinoChoice);return;}
    if(target.id==="redeem-code"){redeemSecretCode();return;}
    if(target.dataset.musicChoice){state.musicAsked=true;state.musicOn=target.dataset.musicChoice==="on";$("music-prompt").close();if(state.musicOn)startMusic(true);renderOptions();save();return;}
    if(target.dataset.customFilter){customizationFilter=target.dataset.customFilter;renderCustomizationShop();return;}
    if(target.dataset.customBuy){buyCustomization(target.dataset.customBuy);return;}
    if(target.dataset.customEquip){equipCustomization(target.dataset.customEquip);return;}
    if(target.dataset.explainPage){const id=target.dataset.explainPage;$("page-help-title").textContent=`${menuNames[id]} explained`;$("page-help-text").textContent=pageExplanations[id]||"This page is part of your bakery game.";const faq=$("page-help-faq");faq.replaceChildren();for(const [question,answer]of pageHelpQuestions[id]||[]){const details=document.createElement("details"),summary=document.createElement("summary"),paragraph=document.createElement("p");details.className="page-help-question";summary.textContent=question;paragraph.textContent=answer;details.append(summary,paragraph);faq.append(details);}$("page-help").showModal();playSound("menu");return;}
    if(target.matches(".amount-button")){state.buyMode=target.dataset.amount;document.querySelectorAll(".amount-button").forEach(x=>x.classList.toggle("active",x===target));render();save();return;}
    if(target.matches(".upgrade-filter")){filter=target.dataset.filter;document.querySelectorAll(".upgrade-filter").forEach(x=>x.classList.toggle("active",x===target));renderUpgrades();return;}
    if(target.dataset.marketChart){const id=target.dataset.marketChart;if(marketChartItems.has(id))marketChartItems.delete(id);else marketChartItems.add(id);renderMarket();return;}
    if(target.id==="clicker"){click(e);return;} if(target.id==="special-event"){collectSpecial();return;}
    if(target.dataset.buy)buyBuilding(target.dataset.buy);if(target.dataset.upgrade)buyUpgrade(target.dataset.upgrade);if(target.dataset.plant)plant(Number(target.dataset.plant),target.dataset.crop);if(target.dataset.harvest)harvest(Number(target.dataset.harvest));if(target.dataset.marketBuy)marketTrade(target.dataset.marketBuy,"buy");if(target.dataset.marketSell)marketTrade(target.dataset.marketSell,"sell");if(target.dataset.spell)cast(target.dataset.spell);if(target.dataset.forge)forgeRelic(target.dataset.forge);
    if(target.dataset.exchange){state.money-=XISIA_EXCHANGE_COST;state.xisia++;state.marketTrades=(state.marketTrades||0)+1;purchaseFeedback();checkAchievements();render();save();}
    if(target.dataset.legend){let u=legendUpgrades.find(x=>x.id===target.dataset.legend);if(u&&state.legends>=u.cost&&(state.legendTotalEarned||0)>=u.unlock&&!state.legendBought.includes(u.id)){state.legends-=u.cost;state.legendBought.push(u.id);purchaseFeedback();checkAchievements();render();save();}}
    if(target.id==="garden-upgrade"){let cost=50000*Math.pow(4,state.garden.level);if(state.money>=cost){state.money-=cost;state.garden.level++;if(state.garden.plots.length<2+state.garden.level)state.garden.plots.push(null);purchaseFeedback();checkAchievements();render();save();}}
    if(target.id==="ascend-button")ascend();
    if(target.id==="number-format"){state.compact=!state.compact;target.textContent=state.compact?"Compact numbers":"Full numbers";render();save();}
    if(target.id==="motion-toggle"){state.reducedMotion=!state.reducedMotion;target.textContent=state.reducedMotion?"On":"Off";render();save();}
    if(target.id==="sound-toggle"){state.soundOn=!state.soundOn;render();playSound("menu");save();}
    if(target.id==="music-toggle"){state.musicAsked=true;state.musicOn=!state.musicOn;if(state.musicOn)startMusic(true);else stopMusic();renderOptions();save();}
    if(target.id==="save-settings"){save();notice("Settings and game progress saved in this browser.");}
    if(target.id==="export-button"&&confirm("Export a copy of your save? The file contains your game progress and settings. Keep it somewhere private, especially if you share this device.")){exportSaveFile().catch(error=>{console.warn("Save export was cancelled or failed.",error);notice("Save export was cancelled. Try again and choose a file location.");});}
    if(target.id==="import-button")$("import-file").click();
    if(target.id==="reset-button"&&confirm("Erase this browser's local game save and start over?")){try{localStorage.removeItem(SAVE_KEY);localStorage.removeItem(SAVE_BACKUP_KEY);localStorage.removeItem(SAVE_BACKUP_TIME_KEY);}catch{};openSaveDb().then(db=>{if(db)db.transaction(DB_STORE,"readwrite").objectStore(DB_STORE).delete(SAVE_KEY);});durableSave=null;stopMusic();state=fresh();page="bakery";switchPage(page);$("music-prompt").showModal();save();}
  });
  $("secret-code").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();redeemSecretCode();}});
  $("import-file").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());const validBuildings=data?.buildings&&typeof data.buildings==="object"&&!Array.isArray(data.buildings);const validBought=data?.bought===undefined||Array.isArray(data.bought)||(data.bought&&typeof data.bought==="object"&&!Array.isArray(data.bought));if(!data||typeof data!=="object"||!Number.isFinite(data.money)||data.money<0||!validBuildings||!validBought)throw new Error("Invalid save");if(confirm("WARNING: Importing this file replaces the current progress and settings in this browser. This cannot be undone unless you have an exported backup. Only import a save file you trust. Continue?")){durableSave=data;try{localStorage.setItem(SAVE_KEY,JSON.stringify(data));}catch{}load();page="bakery";switchPage(page);notice("Save imported.");}}catch(err){notice("That file is not a valid game save.");}e.target.value="";});
  $("sound-volume").addEventListener("input",e=>{state.soundVolume=Math.max(0,Math.min(1,Number(e.target.value)/100));save();});
  $("music-volume").addEventListener("input",e=>{state.musicVolume=Math.max(0,Math.min(1,Number(e.target.value)/100));applyMusicVolume();save();});
  $("page-help").addEventListener("click",e=>{if(e.target===$("page-help"))$("page-help").close();});
  document.querySelector(".page-tabs").addEventListener("click",()=>playSound("menu"));
  window.addEventListener("pagehide",save);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")save();});
  installPageExplainers();configureTooltips();
  (async()=>{durableSave=await readDurableSave();load();const now=Date.now();for(const g of marketGoods){const h=state.marketHistory[g.id]||(state.marketHistory[g.id]=[]);if(!h.length)h.push([now,state.marketPrices[g.id]||g.base]);}page=state.activePage||"bakery";switchPage(page);renderTop();applyMusicVolume();if(!state.musicAsked){$("music-prompt").showModal();}else if(state.musicOn){startMusic(true);}if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});ticker=setInterval(tick,1000);save();})();
})();
