// All mock data, ported 1:1 from the original prototype.
// Stage 2 of the roadmap replaces these with real API calls / DB tables —
// until then, every screen imports from here.

export const SPORTS = ["Running","Strength Training","Boxing","Yoga","Cycling","Swimming","Hiking","Basketball","Pilates"];
export const LOCATION_RADIUS_OPTIONS = ["1 mi","5 mi","10 mi","25 mi"];

export const INTERESTS = ["Sport","Fitness","Music","Art","Nature","Food","Wellness","Business","Culture"];
export const GOALS = ["Better Sleep","Fitness","Performance","Nutrition","Recovery","Community","Personal Growth"];
export const OCCUPATIONS = ["Athlete","Founder","Designer","Artist","Coach","Musician","Investor","Engineer","Student","Other"];
export const CONNECT_PREFS = ["Training Partners","Friends","Community","Professional Network","Creative People","Entrepreneurs"];
export const WELCOME_OPTS = [
  {k:"perform", l:"Perform", e:"01"}, {k:"feel", l:"Feel Better", e:"02"}, {k:"connect", l:"Connect", e:"03"},
  {k:"explore", l:"Explore", e:"04"}, {k:"grow", l:"Grow", e:"05"}, {k:"all", l:"All of the above", e:"06"}
];

export const PARTNERS = [
  {id:1,name:"Ember Recovery Lab",cat:"Recovery",location:"Wynwood, Miami",dist:"0.6 mi",rating:4.9,hue:[18,8],desc:"Infrared sauna, contrast therapy and guided cold plunge in a quiet, members-first space.",benefit:"Members save 20% on all sessions",offers:[{name:"Infrared Sauna — 45 min",price:"$38"},{name:"Contrast Therapy Session",price:"$52"},{name:"Guided Cold Plunge",price:"$28"}],lat:38,lng:32},
  {id:2,name:"Ironline Performance",cat:"Fitness",location:"Design District, Miami",hue:[210,225],dist:"1.1 mi",rating:4.8,desc:"Strength coaching built around your training load, not a generic program.",benefit:"First session included with Premium",offers:[{name:"1:1 Strength Session",price:"$65"},{name:"Training Load Assessment",price:"$40"},{name:"4-Week Program Design",price:"$180"}],lat:62,lng:55},
  {id:3,name:"Root & Bloom Kitchen",cat:"Restaurants",location:"Brickell, Miami",hue:[95,70],dist:"0.4 mi",rating:4.7,desc:"Seasonal, high-protein plates designed for training days and rest days alike.",benefit:"Priority pickup for members",offers:[{name:"Table for Two",price:"Market price"},{name:"Weekly Meal Prep Box",price:"$85"}],lat:45,lng:70},
  {id:4,name:"Stillwater Studio",cat:"Wellness",location:"Coconut Grove, Miami",hue:[260,240],dist:"0.9 mi",rating:4.9,desc:"Quiet vinyasa and breathwork classes, small groups, no mirrors.",benefit:"Free trial class",offers:[{name:"Vinyasa Class — Drop-in",price:"$24"},{name:"Breathwork Session",price:"$30"},{name:"5-Class Pack",price:"$105"}],lat:28,lng:48},
  {id:5,name:"Trailhead Collective",cat:"Nature",location:"Key Biscayne, Miami",hue:[140,110],dist:"1.4 mi",rating:4.8,desc:"Community trail runs and weekend hikes across the coastal ridge.",benefit:"Open to all members, no booking needed",offers:[{name:"Weekend Hike — Guided",price:"Free"},{name:"Sunrise Trail Run",price:"Free"}],lat:70,lng:25},
  {id:6,name:"Nocturne Sound Sessions",cat:"Lifestyle",location:"Little Havana, Miami",hue:[300,320],dist:"2.0 mi",rating:4.6,desc:"Late-night listening sessions and live sets in an intimate space.",benefit:"Member-only guest list",offers:[{name:"Listening Session — Entry",price:"$20"},{name:"Reserved Table",price:"$120"}],lat:55,lng:80},
  {id:7,name:"The Grid Boxing Club",cat:"Sport",location:"Wynwood, Miami",hue:[15,0],dist:"1.6 mi",rating:4.9,desc:"Technical boxing training, small classes, real coaching.",benefit:"Complimentary glove fitting",offers:[{name:"Boxing Fundamentals Class",price:"$32"},{name:"1:1 Technique Session",price:"$70"}],lat:20,lng:65},
  {id:8,name:"Halcyon IV & Wellness",cat:"Vitamin & Wellness",location:"Design District, Miami",hue:[190,170],dist:"1.2 mi",rating:4.7,desc:"Qualified wellness providers offering vitamin and IV therapy by appointment.",benefit:"Member consultation included",offers:[{name:"Recovery IV Drip",price:"$95"},{name:"Vitamin B12 Shot",price:"$25"},{name:"Wellness Consultation",price:"Free for members"}],lat:80,lng:50},
  {id:9,name:"Fieldnote Running Club",cat:"Sport",location:"Brickell, Miami",hue:[45,30],dist:"0.7 mi",rating:4.9,desc:"Weekly community runs finishing with coffee, all paces welcome.",benefit:"Free for all members",offers:[{name:"Weekly Group Run",price:"Free"}],lat:50,lng:40},
  {id:10,name:"Lumen Rooftop Series",cat:"Events",location:"Downtown, Miami",hue:[330,300],dist:"2.3 mi",rating:4.8,desc:"Seasonal rooftop gatherings mixing music, food and movement.",benefit:"Early access booking",offers:[{name:"Rooftop Series — Entry",price:"$35"}],lat:35,lng:85},
  {id:11,name:"Meridian Nutrition Coaching",cat:"Nutrition",location:"Coral Gables, Miami",hue:[70,50],dist:"1.3 mi",rating:4.8,desc:"1:1 nutrition coaching built around your training calendar, not a generic meal plan.",benefit:"First consultation included with Premium",offers:[{name:"Initial Consultation",price:"$60"},{name:"4-Week Coaching Plan",price:"$220"}],lat:65,lng:20},
  {id:12,name:"Salt & Char",cat:"Restaurants",location:"Wynwood, Miami",hue:[10,25],dist:"0.8 mi",rating:4.7,desc:"Grilled proteins and seasonal sides, built for training days that need real fuel.",benefit:"10% off for Aequo members",offers:[{name:"Table for Two",price:"Market price"},{name:"Post-Workout Plate — To Go",price:"$22"}],lat:42,lng:58},
  {id:13,name:"Verde Bowls",cat:"Restaurants",location:"Brickell, Miami",hue:[100,80],dist:"0.5 mi",rating:4.8,desc:"Plant-forward grain bowls and cold-pressed juices, all made to order.",benefit:"Free juice with any bowl for members",offers:[{name:"Build-Your-Own Bowl",price:"$16"},{name:"Weekly Bowl Subscription",price:"$70"}],lat:48,lng:62}
];
export const DISCOVER_CATS = ["All","Fitness","Sport","Recovery","Wellness","Nutrition","Restaurants","Nature","Events","Vitamin & Wellness","Lifestyle"];

// The eight core life areas — the foundation of both the Hero globe and
// the Explore life map. One shared source so both stay in sync, and each
// carries its own accent color for the map's cluster-coloring system.
export const PILLARS = [
  {key:"move",label:"Move",icon:"activity",color:"#E0653A",partnerCats:["Fitness","Sport"]},
  {key:"recover",label:"Recover",icon:"droplet",color:"#3D8FA6",partnerCats:["Recovery","Vitamin & Wellness"]},
  {key:"nutrition",label:"Nutrition",icon:"apple",color:"#C7862B",partnerCats:["Nutrition","Restaurants"]},
  {key:"sleep",label:"Sleep",icon:"moon",color:"#5B5FA6",partnerCats:[]},
  {key:"nature",label:"Nature",icon:"leaf",color:"#4B8B5A",partnerCats:["Nature"]},
  {key:"social",label:"Social",icon:"users",color:"#B23D6B",partnerCats:[]},
  {key:"culture",label:"Culture",icon:"music",color:"#8A4FC2",partnerCats:["Lifestyle","Events"]},
  {key:"grow",label:"Grow",icon:"zap",color:"#1F8A72",partnerCats:[]}
];

export const DIETARY_PREFERENCES = [
  {key:"none",label:"No Preference"},
  {key:"vegetarian",label:"Vegetarian"},
  {key:"vegan",label:"Vegan"},
  {key:"highProtein",label:"High-Protein Focus"}
];

export const RECIPES = [
  {id:1,name:"Grilled Chicken Grain Bowl",mealType:"lunch",tags:["post-workout","high-protein"],diet:[],calories:620,protein:48,carbs:55,fat:18,
    ingredients:[{name:"Chicken breast",amount:"200g"},{name:"Quinoa",amount:"150g"},{name:"Roasted vegetables",amount:"1 cup"},{name:"Olive oil",amount:"1 tbsp"}],
    steps:["Season and grill the chicken breast until cooked through.","Cook quinoa according to package instructions.","Roast the vegetables at 200°C for 20 minutes.","Combine and drizzle with olive oil."]},
  {id:2,name:"Greek Yogurt Power Bowl",mealType:"breakfast",tags:["light","recovery"],diet:["vegetarian"],calories:380,protein:28,carbs:42,fat:10,
    ingredients:[{name:"Greek yogurt",amount:"250g"},{name:"Mixed berries",amount:"1 cup"},{name:"Granola",amount:"40g"},{name:"Honey",amount:"1 tsp"}],
    steps:["Layer yogurt in a bowl.","Top with berries and granola.","Finish with a drizzle of honey."]},
  {id:3,name:"Salmon & Sweet Potato",mealType:"dinner",tags:["recovery","post-workout"],diet:[],calories:540,protein:42,carbs:38,fat:22,
    ingredients:[{name:"Salmon fillet",amount:"180g"},{name:"Sweet potato",amount:"1 medium"},{name:"Steamed broccoli",amount:"1 cup"},{name:"Lemon",amount:"1/2"}],
    steps:["Roast sweet potato at 200°C for 30 minutes.","Pan-sear salmon 4 minutes per side.","Steam broccoli until tender.","Finish salmon with a squeeze of lemon."]},
  {id:4,name:"Overnight Oats",mealType:"breakfast",tags:["light","make-ahead"],diet:["vegetarian","vegan"],calories:340,protein:16,carbs:52,fat:9,
    ingredients:[{name:"Rolled oats",amount:"60g"},{name:"Almond milk",amount:"200ml"},{name:"Chia seeds",amount:"1 tbsp"},{name:"Banana",amount:"1/2"}],
    steps:["Combine oats, milk and chia seeds in a jar.","Refrigerate overnight.","Top with sliced banana before eating."]},
  {id:5,name:"Light Lentil Soup",mealType:"dinner",tags:["light"],diet:["vegetarian","vegan"],calories:320,protein:18,carbs:44,fat:6,
    ingredients:[{name:"Red lentils",amount:"150g"},{name:"Carrot",amount:"1"},{name:"Vegetable stock",amount:"600ml"},{name:"Cumin",amount:"1 tsp"}],
    steps:["Sauté diced carrot for 3 minutes.","Add lentils, stock and cumin.","Simmer 20 minutes until lentils are soft.","Blend partially for a creamy texture."]},
  {id:6,name:"Protein Smoothie",mealType:"snack",tags:["post-workout"],diet:["vegetarian"],calories:280,protein:30,carbs:32,fat:5,
    ingredients:[{name:"Protein powder",amount:"1 scoop"},{name:"Banana",amount:"1"},{name:"Oat milk",amount:"300ml"},{name:"Peanut butter",amount:"1 tbsp"}],
    steps:["Add all ingredients to a blender.","Blend until smooth.","Serve immediately."]},
  {id:7,name:"Veggie Egg Scramble",mealType:"breakfast",tags:["high-protein"],diet:["vegetarian"],calories:360,protein:26,carbs:18,fat:20,
    ingredients:[{name:"Eggs",amount:"3"},{name:"Spinach",amount:"1 cup"},{name:"Cherry tomatoes",amount:"1/2 cup"},{name:"Feta",amount:"30g"}],
    steps:["Whisk eggs and season.","Sauté spinach and tomatoes 2 minutes.","Add eggs and scramble gently.","Finish with crumbled feta."]},
  {id:8,name:"Turkey Chili",mealType:"lunch",tags:["recovery","high-protein"],diet:[],calories:480,protein:38,carbs:36,fat:16,
    ingredients:[{name:"Ground turkey",amount:"250g"},{name:"Black beans",amount:"1 cup"},{name:"Diced tomatoes",amount:"400g can"},{name:"Chili spices",amount:"1 tbsp"}],
    steps:["Brown the turkey in a pot.","Add beans, tomatoes and spices.","Simmer 25 minutes, stirring occasionally."]}
];

export const MEMBERS = [
  {id:1,name:"Alex",initial:"A",role:"Professional Athlete",loc:"Miami, FL",interests:["Basketball","Strength","Recovery","Music","Travel","Nature"],lookingFor:["Training Partners","Community","Professional Network"],sports:["Basketball","Boxing"],communities:["Performance","Outdoor","Wellness","Running Club"],goals:["Performance","Recovery"],bio:"Pro athlete turned mentor — training smart over training hard.",hue:[160,190],presence:"here"},
  {id:2,name:"Sarah",initial:"S",role:"Designer",loc:"Miami, FL",interests:["Art","Fashion","Wellness","Yoga","Travel"],lookingFor:["Creative People","Friends"],sports:["Yoga","Pilates"],communities:["Wellness","Creative"],goals:["Recovery","Personal Growth"],bio:"Design lead by day, early morning yoga always.",hue:[280,320],presence:"here"},
  {id:3,name:"Marco",initial:"M",role:"Founder",loc:"Miami, FL",interests:["Running","Nutrition","Entrepreneurship","Reading"],lookingFor:["Professional Network","Entrepreneurs","Training Partners"],sports:["Running","Cycling"],communities:["Performance","Founders","Running Club"],goals:["Performance","Community"],bio:"Building my second company, still make every long run.",hue:[35,15],presence:"here"},
  {id:4,name:"Priya",initial:"P",role:"Physician",loc:"Miami, FL",interests:["Wellness","Nutrition","Nature","Reading"],lookingFor:["Friends","Community"],sports:["Hiking","Swimming"],communities:["Wellness","Outdoor"],goals:["Recovery","Nutrition"],bio:"Physician who believes recovery is half of training.",hue:[140,110],presence:"nearby"},
  {id:5,name:"Jonas",initial:"J",role:"Musician",loc:"Miami, FL",interests:["Music","Culture","Fitness","Travel"],lookingFor:["Creative People","Friends"],sports:["Boxing"],communities:["Creative","Performance","Music"],goals:["Fitness","Personal Growth"],bio:"Musician, boxer, allergic to sitting still.",hue:[210,240],presence:"nearby"},
  {id:6,name:"Elena",initial:"E",role:"Product Manager",loc:"Miami, FL",interests:["Wellness","Business","Food","Culture"],lookingFor:["Professional Network","Friends"],sports:["Pilates","Cycling"],communities:["Wellness","Founders"],goals:["Better Sleep","Personal Growth"],bio:"PM who negotiates deadlines and PRs equally hard.",hue:[330,300],presence:null},
  {id:7,name:"Devon",initial:"D",role:"Chef",loc:"Miami, FL",interests:["Food","Culture","Nature","Fitness"],lookingFor:["Friends","Community"],sports:["Running","Hiking"],communities:["Outdoor","Creative","Running Club"],goals:["Nutrition","Community"],bio:"Runs a supper club, runs trails on off days.",hue:[25,5],presence:null},
  {id:8,name:"Naomi",initial:"N",role:"Investor",loc:"Miami, FL",interests:["Business","Sport","Wellness"],lookingFor:["Entrepreneurs","Professional Network","Training Partners"],sports:["Strength Training","Swimming"],communities:["Founders","Performance"],goals:["Performance","Fitness"],bio:"Backs founders, trains like one.",hue:[195,170],presence:null}
];

export const COMMUNITIES = [
  {id:1,name:"Performance",description:"Athletes and high performers pushing their limits together.",interestTags:["Sport","Fitness"]},
  {id:2,name:"Outdoor",description:"Trail runners, hikers and anyone happier outside.",interestTags:["Nature"]},
  {id:3,name:"Wellness",description:"Recovery, mindfulness and sustainable training.",interestTags:["Wellness"]},
  {id:4,name:"Creative",description:"Designers, artists and musicians building a life around their craft.",interestTags:["Art","Culture"]},
  {id:5,name:"Founders",description:"Builders and entrepreneurs who train as hard as they work.",interestTags:["Business"]},
  {id:6,name:"Running Club",description:"Easy-paced weekly runs and race training, all levels welcome.",interestTags:["Sport","Fitness"]},
  {id:7,name:"Music",description:"Listening sessions, live sets and members who always know what's playing next.",interestTags:["Music","Culture"]}
];

export const EVENTS = [
  {id:1,type:"event",name:"Community Run",communityId:6,day:"SATURDAY",time:"09:00",location:"Fieldnote Running Club",description:"An easy-paced 5K finishing with coffee. All paces welcome, nobody gets left behind.",attendeeIds:[1,3,8]},
  {id:2,type:"event",name:"Hiking Community",communityId:2,day:"SUNDAY",time:"10:00",location:"Trailhead Collective",description:"A 2-hour coastal ridge hike, moderate difficulty, incredible views at the top.",attendeeIds:[4,7]},
  {id:3,type:"event",name:"Boxing Sessions",communityId:1,day:"WEDNESDAY",time:"19:00",location:"The Grid Boxing Club",description:"Technical boxing fundamentals in a small group, real coaching, no experience needed.",attendeeIds:[1,5]},
  {id:4,type:"event",name:"Nocturne Sound Session",communityId:7,day:"FRIDAY",time:"20:30",location:"Nocturne Sound Sessions",description:"A late-night listening session in an intimate space — vinyl only, phones away.",attendeeIds:[2,5]},
  {id:5,type:"event",name:"Cold Plunge Circle",communityId:3,day:"SUNDAY",time:"08:00",location:"Ember Recovery Lab",description:"Guided cold exposure and breathwork to start the day — bring a towel, we handle the rest.",attendeeIds:[2,4]},
  {id:6,type:"event",name:"Founders Breakfast",communityId:5,day:"TUESDAY",time:"08:00",location:"Root & Bloom Kitchen",description:"An unstructured breakfast for members building something — no pitches, just honest conversation.",attendeeIds:[3,6,8]},
  {id:7,type:"event",name:"Pilates & Coffee",communityId:3,day:"THURSDAY",time:"07:30",location:"Stillwater Studio",description:"A 45-minute reformer-style mat class, followed by coffee on the studio patio.",attendeeIds:[2,6]},
  {id:8,type:"event",name:"Rooftop Creative Mixer",communityId:4,day:"SATURDAY",time:"18:00",location:"Lumen Rooftop Series",description:"An evening mixing music, food and conversation for the creative side of Aequo.",attendeeIds:[2,7]},
  {id:9,type:"challenge",name:"30-Day Recovery Challenge",communityId:3,duration:"30 days · started this week",location:"Across all recovery partners",description:"One small recovery habit a day — sauna, cold plunge, breathwork, or an early night — tracked with the community.",attendeeIds:[2,4,6]},
  {id:10,type:"challenge",name:"5K Training Challenge",communityId:6,duration:"4-week program",location:"Fieldnote Running Club",description:"A structured 4-week build from a comfortable jog to a confident 5K, with the Running Club training alongside you.",attendeeIds:[1,3,8]}
];

export const PRESETS = {
  sleep:{ poor:{val:52,label:"Poor",duration:"6h 05m"}, normal:{val:78,label:"Normal",duration:"7h 42m"}, excellent:{val:93,label:"Excellent",duration:"8h 51m"} },
  recovery:{ low:{val:38,label:"Low"}, normal:{val:71,label:"Normal"}, high:{val:90,label:"High"} },
  stress:{ low:{val:22,label:"Low"}, moderate:{val:55,label:"Moderate"}, high:{val:82,label:"High"} }
};

export const MEMBERSHIP_BENEFIT_CATEGORIES = [
  {key:"aiCoach",label:"AI Coach",icon:"spark"},
  {key:"personalization",label:"Personalization",icon:"user"},
  {key:"wearable",label:"Wearable Integration",icon:"watch"},
  {key:"connect",label:"Member Connect",icon:"users"},
  {key:"community",label:"Community",icon:"calendar"},
  {key:"partnerPerks",label:"Partner Benefits",icon:"handshake"},
  {key:"events",label:"Events",icon:"star"},
  {key:"experiences",label:"Exclusive Experiences",icon:"zap"}
];

export const MEMBERSHIP_TIERS = [
  {
    key:"free",name:"Free",price:"$0 / month",priceCents:0,featured:false,
    tagline:"Explore Aequo — no commitment.",
    benefits:{
      aiCoach:"Basic daily check-ins",
      personalization:"General recommendations",
      wearable:"Simulated band preview only",
      connect:"Discover members nearby",
      community:"Join public community events",
      partnerPerks:"Standard partner pricing",
      events:"Public events only",
      experiences:"—"
    }
  },
  {
    key:"premium",name:"Premium",price:"$24 / month",priceCents:2400,featured:true,
    tagline:"The full Aequo experience.",
    benefits:{
      aiCoach:"Full AI Lifestyle Coach, unlimited questions",
      personalization:"Tailored to your goals, wearable data & activity",
      wearable:"Full integration — WHOOP, Garmin, Apple Watch",
      connect:"Full Connect — venues, nearby & direct requests",
      community:"Priority spots, plus create your own groups",
      partnerPerks:"Member discounts across all partners",
      events:"Priority booking on every event",
      experiences:"Quarterly member-only experiences"
    }
  },
  {
    key:"elite",name:"Elite",price:"$68 / month",priceCents:6800,featured:false,
    tagline:"For members who want the most from it.",
    benefits:{
      aiCoach:"Everything in Premium, plus 1:1 mentorship",
      personalization:"Concierge-level — human coaching + AI",
      wearable:"Full integration, plus early hardware access",
      connect:"Everything in Premium",
      community:"Elite-only groups, retreats & mentorship circles",
      partnerPerks:"Best available rates, plus VIP access",
      events:"Guaranteed spots, earliest access",
      experiences:"Monthly elite-only experiences & retreats"
    }
  }
];

export const FUTURE_REVENUE_STREAMS = [
  {key:"partnerCommission",label:"Partner Commissions",desc:"A share of every booking made through Aequo with a partner.",icon:"handshake"},
  {key:"bookings",label:"Bookings",desc:"Booking fees on premium experiences and appointments.",icon:"calendar"},
  {key:"events",label:"Ticketed Events",desc:"Aequo-hosted flagship events and retreats.",icon:"users"},
  {key:"products",label:"Aequo Products",desc:"Apparel and lifestyle goods carrying the Aequo mark.",icon:"shopping"},
  {key:"supplements",label:"Supplements",desc:"A focused supplement line built around the eight pillars.",icon:"droplet"},
  {key:"wearable",label:"Aequo Band",desc:"Proprietary hardware, once the software and community are proven.",icon:"watch"},
  {key:"corporate",label:"Corporate Wellness",desc:"Team memberships purchased directly by employers.",icon:"briefcase"}
];

export const VISIBILITY_LEVELS = [
  {key:"invisible",t:"Invisible",s:"Nobody can see me."},
  {key:"nearby",t:"Nearby",s:"I can discover other members, and I may be shown to others as \"in your area.\""},
  {key:"venue",t:"In This Location",s:"Other members can see that I'm at this partner location right now."},
  {key:"open",t:"Open for Connections",s:"Other members can send me a connection request directly."}
];
